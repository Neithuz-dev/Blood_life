export function createDonorMatchFilter(request) {
  if (request.district.trim().toLocaleLowerCase("en-IN") !== "kollam") return null;
  return {
    bloodGroup: request.bloodGroup,
    district: "Kollam",
    availabilityStatus: "Available",
    emailNotificationsEnabled: true,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  };
}
