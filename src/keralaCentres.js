// Centres transcribed from the supplied Kerala blood-centre lists.
export const keralaCentres = [
  ["mch-alappuzha", "Medical College Hospital", "Alappuzha", "Vandanam, Alappuzha - 688005", "Government"],
  ["womens-children-alappuzha", "Women & Children Hospital", "Alappuzha", "Beach Bazar P.O., Alappuzha - 688012", "Government"],
  ["general-alappuzha", "General Hospital, Alappuzha", "Alappuzha", "General Hospital Road, Anantha Narayanapuram - 688011", "Government"],
  ["carmel-ernakulam", "Carmel Hospital", "Ernakulam", "Ashokapuram, Aluva - 683101", "Private"],
  ["little-flower-angamaly", "Little Flower Hospital", "Ernakulam", "M.C. Road, Angamaly - 683572", "Private"],
  ["aster-medicity", "Aster Medcity", "Ernakulam", "Kuttisahib Road, South Chittoor P.O., Cheranalloor - 682027", "Private"],
  ["amrita-kochi", "Amrita Institute of Medical Sciences", "Ernakulam", "Ponekkara P.O., Ernakulam - 682041", "Private"],
  ["inhs-sanjivani", "INHS Sanjivani", "Ernakulam", "Naval Base Parade Ground, Willingdon Island - 682003", "Defence"],
  ["lisie-kochi", "Lisie Hospital", "Ernakulam", "Kathrikadavu, Kaloor - 682017", "Private"],
  ["medical-trust-kochi", "Medical Trust Hospital", "Ernakulam", "M.G. Road, Ernakulam - 682016", "Private"],
  ["mch-kozhikode", "Government Medical College Hospital", "Kozhikode", "Medical College P.O., Kozhikode - 673008", "Government"],
  ["mch-kannur", "Government Medical College Hospital", "Kannur", "Pariyaram, Kannur - 670503", "Government"],
  ["mch-kottayam", "Government Medical College Hospital", "Kottayam", "Gandhinagar, Kottayam - 686008", "Government"],
  ["mch-thrissur", "Government Medical College Hospital", "Thrissur", "Mulagunnathukavu, Thrissur - 680596", "Government"],
  ["mch-trivandrum", "Government Medical College Hospital", "Thiruvananthapuram", "Medical College P.O., Thiruvananthapuram - 695011", "Government"],
  ["general-trivandrum", "General Hospital", "Thiruvananthapuram", "Red Cross Road, Thiruvananthapuram - 695035", "Government"],
  ["regional-cancer-trivandrum", "Regional Cancer Centre", "Thiruvananthapuram", "Medical College Campus, Thiruvananthapuram - 695011", "Government"],
  ["district-wayanad", "District Hospital", "Wayanad", "Mananthavady, Wayanad - 670645", "Government"],
].map(([id, name, district, address, ownership]) => ({ id, name, district, address, ownership }));

// The same listed Kerala facilities can be selected when creating a blood
// request. Keep this derived list in one place so the UI and API never drift
// apart from the centre data above.
export const keralaHospitals = keralaCentres;

export const keralaCentreById = new Map(keralaCentres.map((centre) => [centre.id, centre]));
