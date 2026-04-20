// src/pages/Main.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../layouts/SideBar";
import HomePage from "./HomePage";

function Base() {
  return (
    <Sidebar>
      <Outlet />
    </Sidebar>
  );
}

export default Base;
