"use client"

import * as React from "react"

import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { RiAddLine, RiBox1Line, RiCommandLine, RiInboxLine, RiNotificationLine, RiWalletLine } from "@remixicon/react"
import type { User } from "@/auth/ProtectedRoute"
import { getOrders } from "@/features/orders/services/orders.service"
import { formatDate, useDebouncedValue } from "@/lib/utils"
import { Spinner } from "./ui/spinner"
import { getNotifications } from "@/features/notifications/services/notification.service"
import { NotificationCard, type NotificationItem } from "@/features/notifications/components/notification.card"
import { OrderCard, type OrderItem } from "@/features/orders/components/order.card"
import { Link } from "react-router-dom"
import { getPayments } from "@/features/payments/services/payments.service"
import { PaymentCard, type PaymentItem } from "@/features/payments/components/payment.component"
import { getProducts } from "@/features/products/services/product.service"
import { ProductCard, type ProductItem } from "@/features/products/components/product.component"

type BaseItem = { id: string }

type NavItem<T extends BaseItem = BaseItem> = {
  id: string
  title: string
  icon: React.ReactNode
  url: string
  searchPlaceholder?: string
  isActive: boolean
  fetchItems: (params: FetchParams) => Promise<FetchResult<T>>
  renderItem: (item: T) => React.ReactNode
}

function defineNavItem<T extends BaseItem>(item: NavItem<T>): NavItem<any> {
  return item
}

type FetchParams = {
  page: number
  query: string
  signal: AbortSignal
}

type FetchResult<T> = {
  items: T[]
  hasMore: boolean
}

const PAGE_SIZE = 10

const navMain: NavItem<any>[] = [
  defineNavItem<NotificationItem>({
    id: "notifications",
    title: "Notificações",
    url: "#",
    icon: <RiNotificationLine />,
    isActive: true,
    searchPlaceholder: "Digite a notificação...",
    fetchItems: async ({ page, signal }) => {
      const response = await getNotifications({ page, limit: PAGE_SIZE }, signal);

      return {
        items: response.data.map((n) => ({
          id: String(n.id),
          title: n.title,
          description: n.description,
          createdAt: formatDate(n.createdAt),
          read: n.read,
          url: n.url,
        })),
        hasMore: response.meta.totalPages > page,
      }
    },
    renderItem: (item) => <NotificationCard item={item} />,
  }),
  defineNavItem<OrderItem>({
    id: "pedidos",
    title: "Pedidos",
    url: "/orders",
    icon: <RiInboxLine />,
    isActive: true,
    searchPlaceholder: "Digite o pedido...",
    fetchItems: async ({ page, query, signal }) => {
      const response = await getOrders({ page, limit: PAGE_SIZE, query }, signal);

      return {
        items: response.data.map((o) => ({
          id: String(o.id),
          title: o.name,
          date: formatDate(o.submissionDate),
          order: o.order,
          status: o.deliveredOn ? "delivered" : "delivering",
          deliveredOn: o.deliveredOn ?? undefined,
          url: `https://sellercentral.amazon.com.br/orders-v3/order/${o.order}`,
        })),
        hasMore: response.meta.totalPages > page,
      }
    },
    renderItem: (item) => <OrderCard item={item} />,
  }),
  defineNavItem<PaymentItem>({
    id: "pagamentos",
    title: "Pagamentos",
    url: "/payments",
    icon: <RiWalletLine />,
    isActive: true,
    searchPlaceholder: "Digite o pagamento...",
    fetchItems: async ({ page, query, signal }) => {
      const response = await getPayments({ page, limit: PAGE_SIZE, query }, signal);

      return {
        items: response.data.map((o) => ({
          id: String(o.id),
          title: o.description,
          type: o.type,
          paid: o.paid,
          value: o.value,
          createdAt: formatDate(o.createdAt),
        })),
        hasMore: response.meta.totalPages > page,
      }
    },
    renderItem: (item) => <PaymentCard item={item} />,
  }),
  defineNavItem<ProductItem>({
    id: "produtos",
    title: "Produtos",
    url: "/products",
    icon: <RiBox1Line />,
    isActive: true,
    searchPlaceholder: "Digite o pagamento...",
    fetchItems: async ({ page, query, signal }) => {
      const response = await getProducts({ page, limit: PAGE_SIZE, query }, signal);

      return {
        items: response.data.map((o) => ({
          id: String(o.id),
          asin: o.asin,
          name: o.name,
          cost: o.cost,
          price: o.price,
          isActive: o.isActive,
          createdAt: formatDate(o.createdAt),
        })),
        hasMore: response.meta.totalPages > page,
      }
    },
    renderItem: (item) => <ProductCard item={item} />,
  }),
]

type ListState<T> = {
  items: T[]
  page: number
  hasMore: boolean
  status: "loading" | "idle" | "error"
  error: string | null
}

function createInitialListState<T>(): ListState<T> {
  return {
    items: [],
    page: 0,
    hasMore: true,
    status: "loading",
    error: null,
  }
}

function useInfiniteItems<T extends BaseItem>(tab: NavItem<T>, query: string) {
  const [state, setState] = React.useState<ListState<T>>(createInitialListState<T>)
  const controllerRef = React.useRef<AbortController | null>(null)

  const load = React.useCallback(
    async (page: number) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller

      setState((s) => ({ ...s, status: "loading", error: null }))

      try {
        const result = await tab.fetchItems({ page, query, signal: controller.signal })
        if (controller.signal.aborted) return

        setState((s) => {
          const base = page === 1 ? [] : s.items
          const seen = new Set(base.map((item) => item.id))
          const novos = result.items.filter((item) => !seen.has(item.id))

          return {
            items: [...base, ...novos],
            page,
            hasMore: result.hasMore,
            status: "idle",
            error: null,
          }
        })
      } catch (err: unknown) {
        if (controller.signal.aborted) return
        setState((s) => ({
          ...s,
          status: "error",
          error: err instanceof Error ? err.message : "Erro ao carregar os dados",
        }))
      }
    },
    [tab, query]
  )

  React.useEffect(() => {
    setState(createInitialListState<T>())
    void load(1)
    return () => controllerRef.current?.abort()
  }, [load])

  const { status, hasMore, page } = state

  const loadMore = React.useCallback(() => {
    if (status === "idle" && hasMore) void load(page + 1)
  }, [status, hasMore, page, load])

  const retry = React.useCallback(() => {
    void load(page + 1)
  }, [page, load])

  return { ...state, loadMore, retry }
}

function LoadMoreTrigger({
  onVisible,
  enabled,
}: {
  onVisible: () => void
  enabled: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return

    const root = el.closest<HTMLElement>('[data-slot="sidebar-content"]')

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onVisible()
      },
      { root, rootMargin: "0px 0px 200px 0px" }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled, onVisible])

  return <div ref={ref} aria-hidden className="h-px w-full" />
}

function TabPanel({ tab }: { tab: NavItem }) {
  const [search, setSearch] = React.useState("")
  const query = useDebouncedValue(search.trim(), 400)
  const list = useInfiniteItems(tab, query)

  return (
    <>
      <SidebarHeader className="gap-3.5 border-b p-4">
        <div className="flex w-full items-center justify-between">
          <div className="text-base font-medium text-foreground">{tab.title}</div>
          <a href={tab.url} className="group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/80 h-6 gap-1 rounded-none px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3">
            <RiAddLine />
            Ver todos
          </a>
        </div>

        {tab.searchPlaceholder && (
          <SidebarInput
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab.searchPlaceholder}
          />
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            {list.items.map((entry) => (
              <React.Fragment key={entry.id}>{tab.renderItem(entry)}</React.Fragment>
            ))}

            {list.status === "loading" && (
              <Spinner className="self-center" />
            )}

            {list.status === "error" && (
              <div className="flex flex-col items-start gap-2 p-4 text-sm">
                <p className="text-destructive">{list.error}</p>
                <button
                  type="button"
                  onClick={list.retry}
                  className="underline underline-offset-4"
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {list.status === "idle" && list.items.length === 0 && (
              <p className="p-4 text-sm text-muted-foreground">
                {query ? `Nenhum resultado para "${query}".` : "Nada por aqui."}
              </p>
            )}

            <LoadMoreTrigger
              onVisible={list.loadMore}
              enabled={list.status === "idle" && list.hasMore}
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </>
  )
}

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user: User
  onLogout: () => void
}

export function AppSidebar({ user, onLogout, ...props }: AppSidebarProps) {
  const [activeId, setActiveId] = React.useState(navMain[0].id)
  const activeItem = navMain.find((item) => item.id === activeId) ?? navMain[0]
  const { setOpen, isMobile, setOpenMobile } = useSidebar()

  return (
    <Sidebar
      collapsible="icon"
      className="overflow-hidden *:data-[sidebar=sidebar]:flex-row"
      {...props}
    >
      <Sidebar
        collapsible="none"
        className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                className="md:h-8 md:p-0"
                render={<a href="/" />}
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <RiCommandLine className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Amazon</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="px-1.5 md:px-0">
              <SidebarMenu>
                {navMain.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      tooltip={{ children: item.title, hidden: false }}
                      render={isMobile ? <Link to={item.url} /> : undefined}
                      onClick={() => {
                        if (isMobile) {
                          setOpenMobile(false)
                          return
                        }
                        setActiveId(item.id)
                        setOpen(true)
                      }}
                      isActive={activeId === item.id}
                      className="px-2.5 md:px-2"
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
        <SidebarFooter>
          <NavUser user={user} onLogout={onLogout} />
        </SidebarFooter>
      </Sidebar>

      <Sidebar collapsible="none" className="hidden min-w-0 flex-1 md:flex">
        <TabPanel key={activeItem.id} tab={activeItem} />
      </Sidebar>
    </Sidebar>
  )
}
