import TeamMember from "../models/TeamMember.js";
import { removeUploadedFile } from "../middleware/upload.js";

const parseSocial = (body, existing = {}) => {
  let socialObj = { ...existing };
  if (body.social) {
    try {
      const parsed = typeof body.social === "string" ? JSON.parse(body.social) : body.social;
      socialObj = { ...socialObj, ...parsed };
    } catch {
      // ignore malformed json and fall back to individual fields
    }
  }
  for (const key of ["facebook", "twitter", "linkedin", "instagram"]) {
    if (body[key] !== undefined) {
      socialObj[key] = String(body[key]).trim();
    }
  }
  return {
    facebook: (socialObj.facebook || "").trim(),
    twitter: (socialObj.twitter || "").trim(),
    linkedin: (socialObj.linkedin || "").trim(),
    instagram: (socialObj.instagram || "").trim(),
  };
};

export const getTeamMembers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") {
      filter.isActive = true;
    }
    const members = await TeamMember.find(filter).sort({ createdAt: 1 }).lean();
    res.json({ members });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch team members." });
  }
};

export const createTeamMember = async (req, res) => {
  try {
    const { name, role, isActive } = req.body;

    if (!name?.trim() || !role?.trim()) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ message: "Name and role/designation are required." });
    }

    if (!req.uploadedImagePath) {
      return res.status(400).json({ message: "Team member photo is required." });
    }

    const member = await TeamMember.create({
      name: name.trim(),
      role: role.trim(),
      image: req.uploadedImagePath,
      social: parseSocial(req.body),
      isActive: isActive === undefined ? true : isActive === "true" || isActive === true,
    });

    res.status(201).json({ message: "Team member added successfully!", member });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to create team member." });
  }
};

export const updateTeamMember = async (req, res) => {
  try {
    const member = await TeamMember.findById(req.params.id);
    if (!member) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(404).json({ message: "Team member not found." });
    }

    const { name, role, isActive } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Name cannot be empty." });
      }
      member.name = name.trim();
    }

    if (role !== undefined) {
      if (!role.trim()) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Role/designation cannot be empty." });
      }
      member.role = role.trim();
    }

    if (isActive !== undefined) {
      member.isActive = isActive === "true" || isActive === true;
    }

    member.social = parseSocial(req.body, member.social?.toObject?.() || member.social || {});

    if (req.uploadedImagePath) {
      removeUploadedFile(member.image);
      member.image = req.uploadedImagePath;
    }

    await member.save();
    res.json({ message: "Team member updated successfully!", member });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to update team member." });
  }
};

export const deleteTeamMember = async (req, res) => {
  try {
    const member = await TeamMember.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ message: "Team member not found." });
    }

    removeUploadedFile(member.image);
    res.json({ message: "Team member deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete team member." });
  }
};
