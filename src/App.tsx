import {
  ArrowUp,
  Clock,
  Download,
  Eye,
  Lock,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Sun,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IUser, UserForm } from "@/store/useUsersStore";
import { useUsersStore } from "@/store/useUsersStore";

const statuses = ["All status", "Active", "Inactive"];
const cities = ["All cites", "Dushanbe", "Bokhtar", "Khujand", "Kulob", "Hisor"];

const emptyForm: UserForm = {
  name: "",
  surname: "",
  email: "",
  city: "Dushanbe",
  status: "Active",
  phone: "",
  image: "/users/user1.png",
};

type ModalType = "none" | "add" | "edit" | "info" | "delete";

function App() {
  const { users, fetchUsers, isLoading, error, postUser, editUser, deleteUser } =
    useUsersStore();

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [statusFilter, setStatusFilter] = useState("All status");
  const [cityFilter, setCityFilter] = useState("All cites");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalType>("none");
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    document.documentElement.className = theme;
    document.body.className = theme;
  }, [theme]);

  const cityOptions = useMemo(() => {
    const defaultCities = cities.filter((city) => city !== "All cites");
    const apiCities = users.map((user) => user.city).filter(Boolean);

    return ["All cites", ...new Set([...defaultCities, ...apiCities])];
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const fullName = `${user.name} ${user.surname}`.toLowerCase();
      const text = `${fullName} ${user.email} ${user.city} ${user.phone}`.toLowerCase();
      const statusOk = statusFilter === "All status" || user.status === statusFilter;
      const cityOk = cityFilter === "All cites" || user.city === cityFilter;
      const searchOk = text.includes(search.toLowerCase());

      return statusOk && cityOk && searchOk;
    });
  }, [users, statusFilter, cityFilter, search]);

  function closeModal() {
    setModal("none");
    setSelectedUser(null);
    setForm(emptyForm);
  }

  function openAddModal() {
    setForm(emptyForm);
    setSelectedUser(null);
    setModal("add");
  }

  function openInfoModal(user: IUser) {
    setSelectedUser(user);
    setModal("info");
  }

  function openEditModal(user: IUser) {
    setSelectedUser(user);
    setForm({
      name: user.name,
      surname: user.surname,
      email: user.email,
      city: user.city,
      status: user.status,
      phone: user.phone,
      image: user.image,
    });
    setModal("edit");
  }

  function openDeleteModal(user: IUser) {
    setSelectedUser(user);
    setModal("delete");
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const fieldName = event.target.name as keyof UserForm;
    const value = event.target.value;

    setForm((prev) => ({ ...prev, [fieldName]: value } as UserForm));
  }

  function handleImageFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function toggleStatus() {
    setForm((prev) => ({
      ...prev,
      status: prev.status === "Active" ? "Inactive" : "Active",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (modal === "edit" && selectedUser) {
      await editUser(selectedUser.id, form);
    } else {
      await postUser(form);
    }

    closeModal();
  }

  async function handleDelete() {
    if (selectedUser) {
      await deleteUser(selectedUser.id);
    }

    closeModal();
  }

  return (
    <main className="page">
      <div className="top-line">
        <h1>User List</h1>

        <div className="top-actions">
          <Button className="new-button" onClick={openAddModal}>
            <Plus size={20} />
            NEW
          </Button>

          <div className="theme-switch">
            <Button
              className={theme === "light" ? "theme-button active" : "theme-button"}
              onClick={() => setTheme("light")}
            >
              <Sun size={18} />
              LIGHT
            </Button>
            <Button
              className={theme === "dark" ? "theme-button active" : "theme-button"}
              onClick={() => setTheme("dark")}
            >
              DARK
              <Moon size={18} />
            </Button>
          </div>
        </div>
      </div>

      <div className="filters-line">
        <div className="filters-left">
          <div className="filter-select">
            <label>Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === "All status" ? "All status" : status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="filter-select">
            <label>City</label>
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {cityOptions.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city === "All cites" ? "All cites" : city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="search-box">
          <label>Search</label>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, email, etc..."
          />
          <Search size={24} />
        </div>
      </div>

      <section className="table-wrap">
        <div className="table-head">
          <div className="name-col">
            <User size={19} />
            Name
          </div>
          <div>
            <Lock size={16} />
            {"\u0413\u043e\u0440\u043e\u0434"}
          </div>
          <div>
            <Clock size={16} />
            Status
            <ArrowUp size={17} />
          </div>
          <div>
            <Tag size={17} />
            Phone
          </div>
          <div />
        </div>

        {isLoading && <div className="empty-row">Loading...</div>}
        {error && <div className="empty-row">Start API: npm run server</div>}
        {!isLoading && !error && filteredUsers.length === 0 && (
          <div className="empty-row">No users found</div>
        )}

        {!isLoading &&
          !error &&
          filteredUsers.map((user) => (
            <div className="table-row" key={user.id}>
              <div className="name-col user-cell">
                <img src={user.image} alt={`${user.name} ${user.surname}`} />
                <div>
                  <h3>
                    {user.name} {user.surname}
                  </h3>
                  <p>{user.email}</p>
                </div>
              </div>

              <div>{user.city}</div>

              <div>
                <span
                  className={
                    user.status === "Active" ? "status active-status" : "status inactive-status"
                  }
                >
                  {user.status.toUpperCase()}
                </span>
              </div>

              <div className="phone-text">{user.phone}</div>

              <div className="row-actions">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="dots-button" variant="ghost" size="icon">
                      <MoreHorizontal size={26} />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent className="actions-menu" align="end">
                    <DropdownMenuItem onSelect={() => openInfoModal(user)}>
                      <Eye size={22} />
                      Info
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => openEditModal(user)}>
                      <Pencil size={22} />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem className="danger" onSelect={() => openDeleteModal(user)}>
                      <Trash2 size={22} />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
      </section>

      <Dialog
        open={modal === "add" || modal === "edit"}
        onOpenChange={(open) => !open && closeModal()}
      >
        <DialogContent className="user-modal form-modal" showCloseButton={false}>
          <form onSubmit={handleSubmit}>
            <DialogHeader className="modal-head">
              <DialogTitle>{modal === "add" ? "Add new" : "Edit user"}</DialogTitle>
              <DialogClose asChild>
                <Button type="button" className="modal-close" variant="ghost" size="icon">
                  <X size={24} />
                </Button>
              </DialogClose>
            </DialogHeader>

            <div className="form-body">
              <label className="field">
                <span>Image</span>
                <Input
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="Image URL"
                />
                <label className="file-icon">
                  <Download size={22} />
                  <Input type="file" accept="image/png,image/jpeg" onChange={handleImageFile} />
                </label>
              </label>

              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Name"
                required
              />
              <Input
                name="surname"
                value={form.surname}
                onChange={handleChange}
                placeholder="Surname"
                required
              />
              <Input
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="E-mail"
                required
              />

              <label className="field">
                <span>State</span>
                <Button
                  type="button"
                  className={
                    form.status === "Active"
                      ? "status-toggle active-toggle"
                      : "status-toggle inactive-toggle"
                  }
                  onClick={toggleStatus}
                >
                  {form.status}
                </Button>
              </label>

              <label className="field">
                <span>City</span>
                <Input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  required
                />
              </label>

              <Input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone"
                required
              />
            </div>

            <div className="modal-footer">
              <Button className="save-button" type="submit">
                SAVE
              </Button>
              <DialogClose asChild>
                <Button className="cancel-button" type="button">
                  CANCEL
                </Button>
              </DialogClose>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={modal === "info"} onOpenChange={(open) => !open && closeModal()}>
        {selectedUser && (
          <DialogContent className="user-modal small-modal" showCloseButton={false}>
            <DialogHeader className="modal-head">
              <DialogTitle>User info</DialogTitle>
              <DialogClose asChild>
                <Button type="button" className="modal-close" variant="ghost" size="icon">
                  <X size={24} />
                </Button>
              </DialogClose>
            </DialogHeader>

            <div className="info-body">
              <img src={selectedUser.image} alt={`${selectedUser.name} ${selectedUser.surname}`} />
              <h3>
                {selectedUser.name} {selectedUser.surname}
              </h3>
              <p>{selectedUser.email}</p>

              <div className="info-line">
                <span>City</span>
                <b>{selectedUser.city}</b>
              </div>
              <div className="info-line">
                <span>Status</span>
                <span
                  className={
                    selectedUser.status === "Active"
                      ? "status active-status"
                      : "status inactive-status"
                  }
                >
                  {selectedUser.status.toUpperCase()}
                </span>
              </div>
              <div className="info-line">
                <span>Phone</span>
                <b>{selectedUser.phone}</b>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={modal === "delete"} onOpenChange={(open) => !open && closeModal()}>
        {selectedUser && (
          <DialogContent className="user-modal delete-modal" showCloseButton={false}>
            <DialogHeader className="modal-head">
              <DialogTitle>Delete user</DialogTitle>
              <DialogClose asChild>
                <Button type="button" className="modal-close" variant="ghost" size="icon">
                  <X size={24} />
                </Button>
              </DialogClose>
            </DialogHeader>

            <p>
              Delete {selectedUser.name} {selectedUser.surname}?
            </p>

            <div className="modal-footer">
              <Button className="delete-button" type="button" onClick={handleDelete}>
                DELETE
              </Button>
              <DialogClose asChild>
                <Button className="cancel-button" type="button">
                  CANCEL
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}

export default App;
