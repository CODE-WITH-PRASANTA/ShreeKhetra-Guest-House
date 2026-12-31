import PDFDocument from "pdfkit";
import sharp from "sharp";

const LOGO_URL =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/SriKshetra%20Residency%2003.webp";

let cachedLogoPng = null;

const getLogoPngBuffer = async () => {
  if (cachedLogoPng) return cachedLogoPng;
  try {
    const res = await fetch(LOGO_URL);
    if (!res.ok) return null;
    const arrayBuf = await res.arrayBuffer();
    cachedLogoPng = await sharp(Buffer.from(arrayBuf)).png().toBuffer();
    return cachedLogoPng;
  } catch {
    return null;
  }
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const fmtTime12h = (timeStr = "") => {
  if (!timeStr) return "";
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${period}`;
};

const nightsBetween = (a, b) => {
  if (!a || !b) return 1;
  const diff = Math.round(
    (new Date(`${String(b).slice(0, 10)}T00:00:00`) -
      new Date(`${String(a).slice(0, 10)}T00:00:00`)) /
      86400000
  );
  return Math.max(1, Number.isFinite(diff) ? diff : 1);
};

export const generateInvoicePdfBuffer = async (booking) => {
  const logoPng = await getLogoPngBuffer();

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 45 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const left = 45;
    const right = pageWidth - 45;
    const contentWidth = right - left;

    // Header Banner
    doc.rect(0, 0, pageWidth, 118).fill("#0b2f45");
    doc.rect(0, 118, pageWidth, 4).fill("#d9a441");

    if (logoPng) {
      doc.roundedRect(left, 22, 128, 72, 8).fill("#ffffff");
      doc.image(logoPng, left + 8, 28, { fit: [112, 60], align: "center", valign: "center" });
    }

    const roomDoc = booking.roomDetails || null;
    const propertyLocation = roomDoc?.location || "SriKhetra Residency";

    doc
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(20)
      .text("BOOKING INVOICE", left, 32, { width: contentWidth, align: "right" });
    doc
      .fillColor("#fde68a")
      .font("Helvetica")
      .fontSize(10)
      .text(propertyLocation, left, 58, {
        width: contentWidth,
        align: "right",
      })
      .text(`Invoice Ref: ${booking.code || "—"}`, left, 74, {
        width: contentWidth,
        align: "right",
      });

    // Meta Summary Row
    let y = 144;
    const nights = nightsBetween(booking.checkIn, booking.checkOut);
    const totalAmt = Number(booking.amount || 0);
    const paidAmt = Number(booking.paid || 0);
    const dueAmt = Math.max(0, totalAmt - paidAmt);
    const payStatus = String(booking.paymentStatus || "unpaid").toUpperCase();

    doc
      .roundedRect(left, y, contentWidth, 64, 8)
      .fillAndStroke("#fffdf8", "#eedfc1");

    const colW = contentWidth / 4;
    const metaItems = [
      ["BOOKING ID", booking.code || "—"],
      ["BOOKED ON", fmtDate(booking.createdAt)],
      ["BOOKING STATUS", String(booking.status || "pending").toUpperCase()],
      ["PAYMENT STATUS", payStatus],
    ];
    metaItems.forEach(([label, val], idx) => {
      const x = left + idx * colW + 14;
      doc.fillColor("#64748b").font("Helvetica-Bold").fontSize(8).text(label, x, y + 14);
      doc.fillColor("#0b2f45").font("Helvetica-Bold").fontSize(11).text(val, x, y + 30);
    });

    // Guest & Payment Details (2 columns)
    y += 86;
    const halfW = (contentWidth - 16) / 2;
    const boxH = 128;

    doc
      .roundedRect(left, y, halfW, boxH, 8)
      .fillAndStroke("#ffffff", "#e2e8f0");
    doc.fillColor("#0b2f45").font("Helvetica-Bold").fontSize(11).text("Guest Details", left + 14, y + 14);
    doc.moveTo(left + 14, y + 32).lineTo(left + halfW - 14, y + 32).strokeColor("#f1e6d2").stroke();

    doc.fillColor("#475569").font("Helvetica").fontSize(9.5);
    doc.text(`Name: ${booking.name || "—"}`, left + 14, y + 42, { width: halfW - 28, ellipsis: true, lineBreak: false });
    doc.text(`Phone: ${booking.phone || "—"}`, left + 14, y + 60, { width: halfW - 28, ellipsis: true, lineBreak: false });
    doc.text(`Email: ${booking.email || "—"}`, left + 14, y + 78, { width: halfW - 28, ellipsis: true, lineBreak: false });
    doc.text(`Guests: ${booking.guests || 1} Guest(s)`, left + 14, y + 96, { width: halfW - 28, ellipsis: true, lineBreak: false });

    const rightBoxX = left + halfW + 16;
    doc
      .roundedRect(rightBoxX, y, halfW, boxH, 8)
      .fillAndStroke("#ffffff", "#e2e8f0");
    doc.fillColor("#0b2f45").font("Helvetica-Bold").fontSize(11).text("Payment Details", rightBoxX + 14, y + 14);
    doc.moveTo(rightBoxX + 14, y + 32).lineTo(rightBoxX + halfW - 14, y + 32).strokeColor("#f1e6d2").stroke();

    doc.fillColor("#475569").font("Helvetica").fontSize(9.5);
    doc.text(`Method: ${String(booking.paymentMethod || "—").toUpperCase()}`, rightBoxX + 14, y + 42, { width: halfW - 28, ellipsis: true, lineBreak: false });
    doc.text(`Payment ID: ${booking.razorpayPaymentId || "—"}`, rightBoxX + 14, y + 60, { width: halfW - 28, ellipsis: true, lineBreak: false });
    doc.text(`Order ID: ${booking.razorpayOrderId || "—"}`, rightBoxX + 14, y + 78, { width: halfW - 28, ellipsis: true, lineBreak: false });
    doc.text(`Source: ${booking.source || "—"}`, rightBoxX + 14, y + 96, { width: halfW - 28, height: 24, ellipsis: true });

    // Stay Breakdown Table
    y += 148;
    const col1X = left + 12;
    const col1W = 162;
    const col2X = left + 182;
    const col2W = 124;
    const col3X = left + 314;
    const col3W = 98;
    const col4X = left + 418;
    const col4W = contentWidth - 430;

    doc.rect(left, y, contentWidth, 30).fill("#0b2f45");
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9);
    doc.text("ROOM & STAY DESCRIPTION", col1X, y + 10, { width: col1W });
    doc.text("DATES", col2X, y + 10, { width: col2W });
    doc.text("NIGHTS / ROOMS", col3X, y + 10, { width: col3W });
    doc.text("AMOUNT", col4X, y + 10, { width: col4W, align: "right" });

    y += 30;
    const roomsLabel = `${booking.roomsCount || 1} ${(booking.roomsCount || 1) === 1 ? "Room" : "Rooms"}`;
    const nightsLabel = `${nights} ${nights === 1 ? "Night" : "Nights"}`;
    const checkInTime = roomDoc?.checkIn ? fmtTime12h(roomDoc.checkIn) : "";
    const checkOutTime = roomDoc?.checkOut ? fmtTime12h(roomDoc.checkOut) : "";
    const timeMeta =
      checkInTime || checkOutTime
        ? `In: ${checkInTime || "—"} · Out: ${checkOutTime || "—"}`
        : "";

    doc.rect(left, y, contentWidth, 64).fillAndStroke("#fffdf8", "#eedfc1");
    doc.fillColor("#0b2f45").font("Helvetica-Bold").fontSize(10);
    doc.text(booking.room || "—", col1X, y + 12, { width: col1W });
    if (timeMeta) {
      doc.fillColor("#64748b").font("Helvetica").fontSize(8.5);
      doc.text(timeMeta, col1X, y + 29, { width: col1W });
    }
    doc.fillColor("#475569").font("Helvetica").fontSize(9);
    doc.text(`${fmtDate(booking.checkIn)} to ${fmtDate(booking.checkOut)}`, col2X, y + 16, {
      width: col2W,
    });
    doc.text(`${nightsLabel} · ${roomsLabel}`, col3X, y + 16, { width: col3W });
    doc.fillColor("#0b2f45").font("Helvetica-Bold").fontSize(10.5);
    doc.text(`INR ${totalAmt.toLocaleString("en-IN")}.00`, col4X, y + 16, {
      width: col4W,
      align: "right",
    });

    // Totals Box
    y += 74;
    const totalsX = right - 230;
    doc.roundedRect(totalsX, y, 230, 96, 8).fillAndStroke("#fffcf5", "#eedfc1");

    doc.fillColor("#475569").font("Helvetica").fontSize(10);
    doc.text("Total Booking Amount", totalsX + 14, y + 14);
    doc.fillColor("#0b2f45").font("Helvetica-Bold").text(`INR ${totalAmt.toLocaleString("en-IN")}.00`, totalsX + 14, y + 14, {
      width: 202,
      align: "right",
    });

    doc.fillColor("#15803d").font("Helvetica").text("Amount Paid", totalsX + 14, y + 38);
    doc.font("Helvetica-Bold").text(`INR ${paidAmt.toLocaleString("en-IN")}.00`, totalsX + 14, y + 38, {
      width: 202,
      align: "right",
    });

    doc.moveTo(totalsX + 14, y + 60).lineTo(totalsX + 216, y + 60).strokeColor("#e2d4b5").stroke();

    doc.fillColor("#0b2f45").font("Helvetica-Bold").fontSize(11);
    doc.text("Balance Due", totalsX + 14, y + 70);
    doc
      .fillColor(dueAmt > 0 ? "#dc2626" : "#0b2f45")
      .text(`INR ${dueAmt.toLocaleString("en-IN")}.00`, totalsX + 14, y + 70, {
        width: 202,
        align: "right",
      });

    // Footer
    doc
      .fillColor("#64748b")
      .font("Helvetica")
      .fontSize(9)
      .text(
        "Thank you for choosing SriKhetra Residency. This is a computer-generated invoice and does not require a physical signature.",
        left,
        doc.page.height - 70,
        { width: contentWidth, align: "center" }
      );

    doc.end();
  });
};
