// English labels shared by several components and pages.

// Status labels, the same as Application::STATUSES in Laravel (plus offer, interview and company statuses)
export const STATUS_LABELS = {
  sent: "Sent",
  viewed: "Viewed",
  shortlisted: "Shortlisted",
  interview: "Interview",
  accepted: "Accepted",
  rejected: "Rejected",
  draft: "Draft",
  published: "Published",
  suspended: "Suspended",
  closed: "Closed",
  scheduled: "Scheduled",
  validated: "Validated",
  pending: "Pending validation",
};

// The statuses a recruiter can give to an application, in order
export const APPLICATION_STATUSES = ["sent", "viewed", "shortlisted", "interview", "accepted", "rejected"];

// The three sub-types of an offer
export const TYPE_LABELS = {
  internship: "Internship",
  employment: "Employment",
  apprenticeship: "Apprenticeship",
};

// Returns the details of the offer's sub-type as a list of { label, value } to display.
// Only one of offer.internship, offer.employment and offer.apprenticeship is filled.
export function getOfferFacts(offer) {
  const facts = [];

  if (offer.internship) {
    facts.push({ label: "Duration", value: `${offer.internship.duration_months} months` });
    facts.push({
      label: "Internship agreement",
      value: offer.internship.agreement_required ? "Required" : "Not required",
    });
    if (offer.internship.required_study_level) {
      facts.push({ label: "Study level", value: offer.internship.required_study_level });
    }
  }

  if (offer.employment) {
    facts.push({
      label: "Contract",
      value: offer.employment.contract_type === "CDI" ? "Permanent (CDI)" : "Fixed-term (CDD)",
    });
    if (offer.employment.required_experience) {
      facts.push({ label: "Experience", value: offer.employment.required_experience });
    }
  }

  if (offer.apprenticeship) {
    facts.push({ label: "Schedule", value: offer.apprenticeship.schedule });
    facts.push({ label: "Duration", value: `${offer.apprenticeship.duration_months} months` });
  }

  return facts;
}
