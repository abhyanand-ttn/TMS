import api from '../api/axios';

const userService = {
  getDevUsers: async () => {
    const { data } = await api.get('/dev/users');
    return data.data;
  },
};

export default userService;
