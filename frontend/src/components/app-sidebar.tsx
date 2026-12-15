"use client"

import * as React from "react"

import { NavUser } from "@/components/nav-user"
import { Label } from "@/components/ui/label"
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
import { Switch } from "@/components/ui/switch"
import { RiInboxLine, RiCommandLine, RiNotificationLine } from "@remixicon/react"
import type { User } from "@/auth/ProtectedRoute"
import { getOrders } from "@/features/orders/services/orders.service"
import { formatDate, useDebouncedValue } from "@/lib/utils"
import { Spinner } from "./ui/spinner"

type ListItem = {
  id: string
  title: string
  subtitle: string
  date: string
  description: string
  url: string
}

type NavItem = {
  id: string
  title: string
  icon: React.ReactNode
  url: string
  searchPlaceholder?: string
  isActive: true
  fetchItems: (params: FetchParams) => Promise<FetchResult>
}

type FetchParams = {
  page: number
  query: string
  signal: AbortSignal
}

type FetchResult = {
  items: ListItem[]
  hasMore: boolean
}

const PAGE_SIZE = 10

const navMain: NavItem[] = [
  {
    id: "notificacoes",
    title: "Notificações",
    url: "#",
    icon: (
      <RiNotificationLine
      />
    ),
    isActive: true,
    searchPlaceholder: "Digite o pedido...",
    fetchItems: async ({ page, query, signal }): Promise<FetchResult> => {
      const response = await getOrders({ page, limit: PAGE_SIZE, query }, signal);

      return {
        items: response.data.map((o) => ({
          id: String(o.id),
          title: o.name,
          subtitle: o.order,
          date: formatDate(o.submissionDate),
          description: "",
          url: `https://sellercentral.amazon.com.br/orders-v3/order/${o.order}`,
        })),
        hasMore: response.meta.totalPages > page,
      }
    }
  },
  {
    id: "pedidos",
    title: "Pedidos",
    url: "#",
    icon: (
      <RiInboxLine
      />
    ),
    isActive: true,
    searchPlaceholder: "Digite o pedido...",
    fetchItems: async ({ page, query, signal }): Promise<FetchResult> => {
      const response = await getOrders({ page, limit: PAGE_SIZE, query }, signal);

      return {
        items: response.data.map((o) => ({
          id: String(o.id),
          title: o.name,
          subtitle: o.order,
          date: formatDate(o.submissionDate),
          description: "",
          url: `https://sellercentral.amazon.com.br/orders-v3/order/${o.order}`,
        })),
        hasMore: response.meta.totalPages > page,
      }
    }
  }
]

type ListState = {
  items: ListItem[];
  page: number;
  hasMore: boolean;
  status: "loading" | "idle" | "error";
  error: string | null;
}

const initialListState: ListState = {
  items: [],
  page: 0,
  hasMore: true,
  status: "loading",
  error: null,
}

function useInfiniteItems(tab: NavItem, query: string) {
  const [state, setState] = React.useState<ListState>(initialListState)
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
    setState(initialListState)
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
          <Label className="flex items-center gap-2 text-sm">
            <span>Não lidos</span>
            <Switch className="shadow-none" />
          </Label>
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
              <a
                key={entry.id}
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full min-w-0 flex-col items-start gap-2 border-b p-4 text-sm leading-tight last-of-type:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <div className="flex w-full min-w-0 items-center gap-2">
                  <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                  <span className="shrink-0 text-xs">{entry.date}</span>
                </div>
                <span className="w-full truncate font-medium">{entry.subtitle}</span>
                {entry.description && (
                  <span className="line-clamp-2 w-full text-xs">{entry.description}</span>
                )}
              </a>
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
  const { setOpen } = useSidebar()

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
                render={<a href="#" />}
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <RiCommandLine className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Acme Inc</span>
                  <span className="truncate text-xs">Enterprise</span>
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
                      onClick={() => {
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
