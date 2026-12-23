export const paths = {
  gardens: "/",
  login: "/login",
  loginAfterRegister: "/login?account=ready",
  register: "/register",
  garden: (gardenId: number) => `/gardens/${gardenId}`,
  editGarden: (gardenId: number) => `/gardens/${gardenId}/edit`,
  editPlant: (gardenId: number, plantId: number) =>
    `/gardens/${gardenId}/plants/${plantId}/edit`,
  api: {
    login: "/api/login",
    logout: "/api/logout",
    register: "/api/register",
    gardens: "/api/gardens",
    garden: (gardenId: number) => `/api/gardens/${gardenId}`,
    gardenPlants: (gardenId: number) => `/api/gardens/${gardenId}/plants`,
    plants: "/api/plants",
    plant: (plantId: number) => `/api/plants/${plantId}`,
  },
};
