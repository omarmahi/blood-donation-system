
const DAYS_BETWEEN_DONATIONS = 90;


function getEligibility(lastDonationDate) {
  if (!lastDonationDate) {
    
    return { eligible: true, eligibleFrom: null };
  }

  const last = new Date(lastDonationDate);
  const eligibleFrom = new Date(last.getTime() + DAYS_BETWEEN_DONATIONS * 24 * 60 * 60 * 1000);
  const eligible = Date.now() >= eligibleFrom.getTime();

  return { eligible, eligibleFrom };
}

module.exports = { getEligibility, DAYS_BETWEEN_DONATIONS };