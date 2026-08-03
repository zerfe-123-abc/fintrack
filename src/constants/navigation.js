import {
  LayoutDashboard,
  Wallet,
  ChartColumn,
  Settings
} from "lucide-react";

export const navigation = [
    {
        label:"Dashboard",
        path:"/",
        icon: LayoutDashboard
    },
    {
        label:"Transaction",
        path:"/transactions",
        icon:Wallet
    },
    {
        label:"Analytics",
        path:"/analysis",
        icon:ChartColumn
    },
    {
        label:"Settings",
        path:"/settings",
        icon:Settings
    }
]