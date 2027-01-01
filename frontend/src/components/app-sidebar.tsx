import type { ComponentProps, ReactNode } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  RiBox1Line,
  RiCalculatorLine,
  RiCommandLine,
  RiInboxLine,
  RiNotificationLine,
  RiWalletLine,
} from "@remixicon/react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

type NavItem = {
  title: string
  url: string
  icon: ReactNode
}

const navMain: NavItem[] = [
  { title: "Notificações", url: "/notifications", icon: <RiNotificationLine /> },
  { title: "Pedidos", url: "/orders", icon: <RiInboxLine /> },
  { title: "Pagamentos", url: "/payments", icon: <RiWalletLine /> },
  { title: "Produtos", url: "/products", icon: <RiBox1Line /> },
  { title: "Calculadora", url: "/calculator", icon: <RiCalculatorLine /> },
]

export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const closeMobile = () => setOpenMobile(false)

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/" onClick={closeMobile} />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <RiCommandLine className="size-4" />
              </div>
              <span className="truncate text-sm font-medium">Amazon</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={pathname.startsWith(item.url)}
                    render={<Link to={item.url} onClick={closeMobile} />}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
