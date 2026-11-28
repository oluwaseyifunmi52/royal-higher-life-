import DonationForm from "../Components/DonateForm.jsx";
import SEO from "../Components/SEO.jsx";

export default function Donate() {
    return (
        <>
            <SEO title="Support Royal HigherLife" description="Learn how to support the evangelism and outreach work of Royal HigherLife Christian Ministries." url="/donate" />
            <DonationForm />
        </>
    );
}
