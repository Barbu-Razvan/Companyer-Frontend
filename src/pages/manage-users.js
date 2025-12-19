import React, { useState } from "react";
import { X } from "lucide-react";
import { useAuth, useUsers } from "App";
import { useNavigate } from "react-router-dom";

export default function ManageUsers() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  if (user?.role != "ROLE_ADMIN")
    navigate("/");

  const { userList, setUserList } = useUsers();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const emptyUser = { username: "", role: "ROLE_USER" };
  const [editingUser, setEditingUser] = useState(emptyUser);
  const [deletingUser, setDeletingUser] = useState(emptyUser);
  const [passwordInput, setPasswordInput] = useState("");

  // === Handlers ===
  const openEdit = (user) => {
    setEditingUser({ ...user });
    setPasswordInput("");
    setEditModalOpen(true);
  };

  const openDelete = (user) => {
    setDeletingUser({ ...user });
    setDeleteModalOpen(true);
  };

  const handleAddUser = async () => {
    if (!editingUser.username || !passwordInput) {
      alert("Numele și parola sunt obligatorii.");
      return;
    }

    try {
      const res = await fetch("/api/add-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          username: editingUser.username,
          role: editingUser.role ?? "ROLE_USER",
          password: passwordInput,
        }),
      });
      const data = await res.json();

      if (!data.error) {
        console.log("User added:", data);
        setUserList((prev = []) => [...prev, { ...editingUser }]);
        setAddModalOpen(false);
      } else {
        alert("Eroare la adăugare: " + data.message);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Eroare de rețea.");
    }
  };

  const handleSaveEdit = async () => {
    try {
      const res = await fetch("/api/edit-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          id: editingUser.id,
          username: editingUser.username,
          role: editingUser.role,
          password: passwordInput,
        }),
      });
      const data = await res.json();

      if (!data.error) {
        console.log("User updated:", data);
        setUserList((prev = []) =>
          prev.map((u) =>
            u.id === editingUser.id ? { ...editingUser } : u
          )
        );
        setEditModalOpen(false);
      } else {
        alert("Eroare la actualizare: " + data.message);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Eroare de rețea.");
    }
  };

  const handleDeleteUser = async () => {
    try {
      const res = await fetch("/api/delete-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ id: deletingUser.id }),
      });
      const data = await res.json();

      if (!data.error) {
        console.log("User deleted:", data);
        setUserList((prev = []) => prev.filter((u) => u.id !== deletingUser.id));
        setDeleteModalOpen(false);
      } else {
        alert("Eroare la ștergere: " + data.message);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Eroare de rețea.");
    }
  };

  // === UI ===
  const Row = ({ user }) => (
    <article className="border-b last:border-b-0" key={user.id}>
      <div className="w-full text-left px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className="font-medium">{user.username}</span>
          <span className="ml-3 text-sm text-gray-500">{user.role}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEdit(user)}
            className="px-3 py-1 bg-primary-500 hover:bg-primary-600 text-white rounded text-sm"
          >
            Edit
          </button>
          <button
            onClick={() => openDelete(user)}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );

  const updateEditingField = (field, value) =>
    setEditingUser((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="w-full h-[calc(100vh-7rem)] lg:h-[calc(100vh-4rem)] p-4 text-gray-800">
      <div className="max-w-4xl h-full mx-auto overflow-hidden flex flex-col">
        <h1 className="text-2xl font-semibold mb-4">Manage Users</h1>

        <div className="flex-1 bg-white rounded-2xl shadow py-2 overflow-hidden">
          <div className="overflow-y-auto w-full h-full">
            {userList.length === 0 ? (
              <p className="p-6 text-center text-gray-500">No users available</p>
            ) : (
              userList.map((u) => <Row key={u.id} user={u} />)
            )}
          </div>
        </div>

        {/* Bottom action */}
        <button
          onClick={() => {
            setEditingUser(emptyUser);
            setPasswordInput("");
            setAddModalOpen(true);
          }}
          className="w-full lg:w-64 bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 rounded-2xl shadow-lg mt-4"
        >
          Add User
        </button>
      </div>

      {/* === Add Modal === */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setAddModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
            <h2 className="text-lg font-semibold mb-4">Add User</h2>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="text-sm text-gray-600">Username</label>
                <input name="username" className="absolute opacity-0 pointer-events-none" />
                <input
                  value={editingUser.username}
                  onChange={(e) => updateEditingField("username", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Password</label>
                <input name="password" type="password" className="absolute opacity-0 pointer-events-none" />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => updateEditingField("role", e.target.value)}
                  className="w-full border bg-gray-100 rounded px-3 py-2 mt-2"
                >
                  <option value="ROLE_USER">ROLE_USER</option>
                  <option value="ROLE_EDITOR">ROLE_EDITOR</option>
                  <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setAddModalOpen(false)} className="px-4 py-2 rounded border">
                Cancel
              </button>
              <button
                onClick={handleAddUser}
                className="px-4 py-2 rounded bg-primary-500 text-white"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === Edit Modal === */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
            <h2 className="text-lg font-semibold mb-4">Edit User</h2>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="text-sm text-gray-600">Username</label>
                <input name="username" className="absolute opacity-0 pointer-events-none" />
                <input
                  value={editingUser.username}
                  onChange={(e) => updateEditingField("username", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Password</label>
                <input name="password" type="password" className="absolute opacity-0 pointer-events-none" />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => updateEditingField("role", e.target.value)}
                  className="w-full border bg-gray-100 rounded px-3 py-2 mt-2"
                >
                  <option value="ROLE_USER">ROLE_USER</option>
                  <option value="ROLE_EDITOR">ROLE_EDITOR</option>
                  <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditModalOpen(false)} className="px-4 py-2 rounded border">
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded bg-primary-500 text-white"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === Delete Modal === */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 text-center relative">
            <button
              onClick={() => setDeleteModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
            <h3 className="text-lg font-semibold mb-3">Delete User</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{" "}
              <span className="font-medium">{deletingUser.username}</span>?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded border"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteUser}
                className="px-4 py-2 rounded bg-red-500 hover:bg-red-600 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
