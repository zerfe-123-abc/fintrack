import {
  LayoutDashboard,
  Wallet,
  ChartColumn,
  PiggyBank,
  Tags,
  Settings
} from "lucide-react";

export const navigation = [
    {
        label:"Dashboard",
        path:"/",
        icon: LayoutDashboard
    },
    {
        label:"Transactions",
        path:"/transactions",
        icon:Wallet
    },
    {
        label:"Budgets",
        path:"/budgets",
        icon:PiggyBank
    },
    {
        label:"Categories",
        path:"/categories",
        icon:Tags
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