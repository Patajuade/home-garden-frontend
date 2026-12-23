export const paths = {
  gardens: "/",
  login: "/login",
  loginAfterRegister: "/login?account=ready",
  register: "/register",
  addGarden: "/gardens/new",
  garden: (gardenId: number) => `/gardens/${gardenId}`,
  addPlant: (gardenId: number) => `/gardens/${gardenId}/plants/new`,
  api: {
    login: "/api/login",
    logout: "/api/logout",
    register: "/api/register",
    gardens: "/api/gardens",
    gardenPlants: (gardenId: number) => `/api/gardens/${gardenId}/plants`,
    plants: "/api/plants",
  },
};
