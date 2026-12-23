export const paths = {
  gardens: "/",
  login: "/login",
  loginAfterRegister: "/login?account=ready",
  register: "/register",
  addGarden: "/gardens/new",
  garden: (gardenId: number) => `/gardens/${gardenId}`,
  api: {
    login: "/api/login",
    logout: "/api/logout",
    register: "/api/register",
    gardens: "/api/gardens",
  },
};
