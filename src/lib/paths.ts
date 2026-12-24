export const paths = {
  gardens: "/",
  login: "/login",
  loginAfterRegister: "/login?account=ready",
  register: "/register",
  garden: (gardenId: number) => `/gardens/${gardenId}`,
  api: {
    login: "/api/login",
    logout: "/api/logout",
    register: "/api/register",
    me: "/api/me",
    gardens: "/api/gardens",
    garden: (gardenId: number) => `/api/gardens/${gardenId}`,
    gardenPlants: (gardenId: number) => `/api/gardens/${gardenId}/plants`,
    plants: "/api/plants",
    plant: (plantId: number) => `/api/plants/${plantId}`,
  },
};
