import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import OurClients from "../../Components/OurClients/OurClients";

const OurHappyClients = () => {
  return (
    <div>
      <Breadcrumb
        title="Our Happy Clients"
        subtitle="Read heartfelt stories from our guests and share your own experience at SriKshetra Residency, Puri."
      />
      <OurClients showWriteForm />
    </div>
  );
};

export default OurHappyClients;
