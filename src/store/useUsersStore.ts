import { BASE_URL } from "@/config/config";
import axios from "axios";
import { create } from "zustand";

export type UserStatus = "Active" | "Inactive";
export type UserId = number | string;

export interface IUser {
  id: UserId;
  name: string;
  surname: string;
  email: string;
  city: string;
  status: UserStatus;
  phone: string;
  image: string;
}

export type UserForm = Omit<IUser, "id">;

interface IUsersStore {
  users: IUser[];
  fetchUsers: () => Promise<void>;
  isLoading: boolean;
  error: boolean;
  deleteUser: (id: UserId) => Promise<void>;
  postUser: (user: UserForm) => Promise<void>;
  editUser: (id: UserId, user: UserForm) => Promise<void>;
}

export const useUsersStore = create<IUsersStore>((set, get) => ({
  users: [],
  isLoading: false,
  error: false,

  fetchUsers: async () => {
    set({ isLoading: true });

    try {
      const { data } = await axios.get(BASE_URL);

      set({
        users: Array.isArray(data) ? data : data?.data || [],
        isLoading: false,
        error: false,
      });
    } catch (error) {
      set({ isLoading: false, error: true });
      console.error(error);
    }
  },

  deleteUser: async (id) => {
    try {
      await axios.delete(`${BASE_URL}/${id}`);
      await get().fetchUsers();
    } catch (error) {
      console.error(error);
    }
  },

  postUser: async (user) => {
    try {
      await axios.post(BASE_URL, user);
      await get().fetchUsers();
    } catch (error) {
      console.error(error);
    }
  },

  editUser: async (id, user) => {
    try {
      await axios.put(`${BASE_URL}/${id}`, user);
      await get().fetchUsers();
    } catch (error) {
      console.error(error);
    }
  },
}));
