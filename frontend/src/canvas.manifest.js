export const manifest = {
  screens: {
    scr_6y165q: { name: "Dashboard", route: "/", state: { "activePage": "Dashboard" }, position: { "x": 160, "y": 220 } },
    scr_ul87wl: { name: "Vehicles", route: "/", state: { "activePage": "Vehicles" }, position: { "x": 1560, "y": 220 } },
    scr_uhkm6n: { name: "Drivers", route: "/", state: { "activePage": "Drivers" }, position: { "x": 2960, "y": 220 } },
    scr_kitlg0: { name: "Trips", route: "/", state: { "activePage": "Trips" }, position: { "x": 4360, "y": 220 } },
    scr_sju3od: { name: "Maintenance", route: "/", state: { "activePage": "Maintenance" }, position: { "x": 5760, "y": 220 } },
    scr_nrwmwp: { name: "Fuel Logs", route: "/", state: { "activePage": "Fuel Logs" }, position: { "x": 7160, "y": 220 } },
    scr_k3elon: { name: "Expenses", route: "/", state: { "activePage": "Expenses" }, position: { "x": 8560, "y": 220 } },
    scr_bgseoe: { name: "Reports", route: "/", state: { "activePage": "Reports" }, position: { "x": 9960, "y": 220 } }
  },
  sections: {
    sec_2mm8c7: { name: "Main Navigation", x: 0, y: 0, width: 11320, height: 1180 }
  },
  layers: [
  { kind: "section", id: "sec_2mm8c7", children: [
    { kind: "screen", id: "scr_6y165q" },
    { kind: "screen", id: "scr_ul87wl" },
    { kind: "screen", id: "scr_uhkm6n" },
    { kind: "screen", id: "scr_kitlg0" },
    { kind: "screen", id: "scr_sju3od" },
    { kind: "screen", id: "scr_nrwmwp" },
    { kind: "screen", id: "scr_k3elon" },
    { kind: "screen", id: "scr_bgseoe" }]
  }]

};