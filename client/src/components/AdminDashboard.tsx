import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users, Calendar, CheckCircle2, Clock, Search, Plus, Settings, LogOut, Filter, Eye, QrCode } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const { data: userData } = useQuery<any>({
    queryKey: ["/api/user"],
    retry: false
  });

  const { data: usersData, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/users"],
    retry: false
  });

  const { data: eventData } = useQuery<any>({
    queryKey: ["/api/events/active"],
    retry: false
  });

  const { data: allEventsData } = useQuery<any>({
    queryKey: ["/api/events"],
    retry: false,
    enabled: userData?.user?.role === "super_admin"
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/logout", {});
      return res.json();
    },
    onSuccess: () => {
      setLocation("/");
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PUT", `/api/admin/users/${id}/status`, { status });
      return res.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Статус обновлён",
        description: "Данные успешно обновлены"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка обновления статуса",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  if (!userData?.user || (userData.user.role !== "admin" && userData.user.role !== "super_admin")) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Доступ запрещён</CardTitle>
            <CardDescription>У вас нет прав для доступа к этой странице</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} className="w-full">На главную</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const users = usersData?.users || [];
  const pendingUsers = users.filter((u: any) => u.status === "pending_approval");
  const approvedUsers = users.filter((u: any) => u.status === "approved");

  const filteredUsers = users.filter((u: any) => {
    const matchesSearch = searchQuery === "" || 
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    
    const matchesPayment = paymentFilter === "all" || 
      (u.onboarding && u.onboarding.paymentType === paymentFilter);
    
    const matchesStatus = statusFilter === "all" || u.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesPayment && matchesStatus;
  });

  const stats = [
    { label: "Всего участников", value: users.length.toString(), icon: Users, color: "text-chart-1" },
    { label: "Ожидают проверки", value: pendingUsers.length.toString(), icon: Clock, color: "text-chart-4" },
    { label: "Подтверждено", value: approvedUsers.length.toString(), icon: CheckCircle2, color: "text-chart-3" },
    { label: "Активное мероприятие", value: eventData?.event ? "1" : "0", icon: Calendar, color: "text-chart-2" },
  ];

  const handleApprove = (id: string) => {
    updateStatusMutation.mutate({ id, status: "approved" });
  };

  const handleReject = (id: string) => {
    updateStatusMutation.mutate({ id, status: "rejected" });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { text: string; className: string }> = {
      pending: { text: "Ожидает", className: "bg-muted text-muted-foreground" },
      pending_approval: { text: "На проверке", className: "bg-chart-4 text-white" },
      approved: { text: "Подтверждён", className: "bg-chart-3 text-white" },
      rejected: { text: "Отклонён", className: "bg-destructive text-white" }
    };
    return variants[status] || variants.pending;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">ExPro Admin</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setLogoutDialogOpen(true)} data-testid="button-logout">
              <LogOut className="h-4 w-4 mr-2" />
              Выход
            </Button>
            <Avatar className="h-9 w-9">
              <AvatarFallback>{userData.user.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Панель управления</h2>
          <p className="text-muted-foreground">Управление мероприятием и участниками</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-2 pb-2">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`stat-value-${i}`}>{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="participants" className="space-y-6">
          <TabsList>
            <TabsTrigger value="participants" data-testid="tab-participants">Участники</TabsTrigger>
            <TabsTrigger value="events" data-testid="tab-events">Мероприятие</TabsTrigger>
            {userData.user.role === "super_admin" && (
              <TabsTrigger value="manage-events" data-testid="tab-manage-events">Управление мероприятиями</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="participants" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Список участников</CardTitle>
                    <CardDescription>Управление заявками и статусами участников</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Поиск по имени или email..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        data-testid="input-search-participants"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-wrap">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Фильтры:</span>
                    
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-[180px]" data-testid="select-role-filter">
                        <SelectValue placeholder="Все роли" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Все роли</SelectItem>
                        <SelectItem value="guest">Гость</SelectItem>
                        <SelectItem value="vip_guest">VIP Гость</SelectItem>
                        <SelectItem value="exhibitor">Экспонент</SelectItem>
                        <SelectItem value="vip_exhibitor">VIP Экспонент</SelectItem>
                        <SelectItem value="client">Заказчик</SelectItem>
                        <SelectItem value="vip_client">VIP Заказчик</SelectItem>
                        <SelectItem value="speaker">Спикер</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                      <SelectTrigger className="w-[180px]" data-testid="select-payment-filter">
                        <SelectValue placeholder="Тип оплаты" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Все типы оплаты</SelectItem>
                        <SelectItem value="full">Полная оплата</SelectItem>
                        <SelectItem value="prepayment">Предоплата</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                        <SelectValue placeholder="Статус" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Все статусы</SelectItem>
                        <SelectItem value="pending_approval">На проверке</SelectItem>
                        <SelectItem value="approved">Подтверждён</SelectItem>
                        <SelectItem value="rejected">Отклонён</SelectItem>
                      </SelectContent>
                    </Select>

                    {(roleFilter !== "all" || paymentFilter !== "all" || statusFilter !== "all") && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          setRoleFilter("all");
                          setPaymentFilter("all");
                          setStatusFilter("all");
                        }}
                        data-testid="button-clear-filters"
                      >
                        Сбросить
                      </Button>
                    )}
                  </div>
                </div>

                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Загрузка...</div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">Участников не найдено</div>
                ) : (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Участник</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Роль</TableHead>
                          <TableHead>Оплата</TableHead>
                          <TableHead>Статус</TableHead>
                          <TableHead className="text-right">Действия</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((user: any) => {
                          const statusBadge = getStatusBadge(user.status);
                          return (
                            <TableRow key={user.id}>
                              <TableCell className="font-medium" data-testid={`text-participant-name-${user.id}`}>
                                {user.fullName}
                              </TableCell>
                              <TableCell data-testid={`text-participant-email-${user.id}`}>{user.email}</TableCell>
                              <TableCell>
                                <Badge variant="outline" data-testid={`badge-participant-role-${user.id}`}>{user.role}</Badge>
                              </TableCell>
                              <TableCell>
                                {user.onboarding?.paymentType ? (
                                  <div className="space-y-1">
                                    <Badge 
                                      variant="outline" 
                                      className={user.onboarding.paymentType === "full" ? "bg-chart-3/10" : "bg-chart-4/10"}
                                      data-testid={`badge-payment-type-${user.id}`}
                                    >
                                      {user.onboarding.paymentType === "full" ? "Полная" : "Предоплата"}
                                    </Badge>
                                    {user.onboarding.paymentType === "prepayment" && user.onboarding.prepaymentAmount && (
                                      <div className="text-xs text-muted-foreground">
                                        {user.onboarding.prepaymentAmount.toLocaleString()} сом
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={statusBadge.className}
                                  data-testid={`badge-participant-status-${user.id}`}
                                >
                                  {statusBadge.text}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedUser(user);
                                      setDetailsDialogOpen(true);
                                    }}
                                    data-testid={`button-view-${user.id}`}
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    Просмотр
                                  </Button>
                                  {user.status !== "approved" && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleApprove(user.id)}
                                      disabled={updateStatusMutation.isPending}
                                      data-testid={`button-approve-${user.id}`}
                                    >
                                      Одобрить
                                    </Button>
                                  )}
                                  {user.status !== "rejected" && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleReject(user.id)}
                                      disabled={updateStatusMutation.isPending}
                                      data-testid={`button-reject-${user.id}`}
                                    >
                                      Отклонить
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Активное мероприятие</CardTitle>
                    <CardDescription>Информация о текущем мероприятии</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {eventData?.event ? (
                  <Card className="p-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-lg">{eventData.event.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {new Date(eventData.event.startDate).toLocaleDateString('ru-RU')} - {new Date(eventData.event.endDate).toLocaleDateString('ru-RU')}
                      </p>
                      <p className="text-sm text-muted-foreground">{eventData.event.location}</p>
                      {eventData.event.description && (
                        <p className="text-sm">{eventData.event.description}</p>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Badge data-testid="badge-event-status">Активно</Badge>
                        <Badge variant="outline" data-testid="badge-event-participants">{users.length} участников</Badge>
                      </div>
                    </div>
                  </Card>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Активное мероприятие не найдено
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {userData.user.role === "super_admin" && (
            <TabsContent value="manage-events" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Управление мероприятиями</CardTitle>
                      <CardDescription>Создание и редактирование мероприятий</CardDescription>
                    </div>
                    <Button 
                      onClick={() => {
                        toast({
                          title: "Функция в разработке",
                          description: "Форма создания мероприятия будет добавлена в следующей версии"
                        });
                      }}
                      data-testid="button-create-event"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Создать мероприятие
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {allEventsData?.events && allEventsData.events.length > 0 ? (
                    <div className="border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Название</TableHead>
                            <TableHead>Даты</TableHead>
                            <TableHead>Локация</TableHead>
                            <TableHead>Статус</TableHead>
                            <TableHead className="text-right">Действия</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {allEventsData.events.map((event: any) => (
                            <TableRow key={event.id}>
                              <TableCell className="font-medium" data-testid={`text-event-name-${event.id}`}>
                                {event.name}
                              </TableCell>
                              <TableCell data-testid={`text-event-dates-${event.id}`}>
                                {new Date(event.startDate).toLocaleDateString('ru-RU')} - {new Date(event.endDate).toLocaleDateString('ru-RU')}
                              </TableCell>
                              <TableCell data-testid={`text-event-location-${event.id}`}>
                                {event.location}
                              </TableCell>
                              <TableCell>
                                <Badge variant={event.isActive ? "default" : "outline"} data-testid={`badge-event-active-${event.id}`}>
                                  {event.isActive ? "Активно" : "Неактивно"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      toast({
                                        title: "Функция в разработке",
                                        description: "Редактирование мероприятий будет добавлено в следующей версии"
                                      });
                                    }}
                                    data-testid={`button-edit-event-${event.id}`}
                                  >
                                    <Settings className="h-4 w-4 mr-1" />
                                    Управление
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      Мероприятия не найдены. Создайте первое мероприятие.
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </main>

      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-participant-details">
          <DialogHeader>
            <DialogTitle>Информация об участнике</DialogTitle>
            <DialogDescription>Полные данные участника и статус регистрации</DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Личные данные</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">ФИО</p>
                      <p className="font-medium" data-testid="text-detail-fullname">{selectedUser.fullName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium" data-testid="text-detail-email">{selectedUser.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Роль</p>
                      <Badge variant="outline" data-testid="badge-detail-role">{selectedUser.role}</Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Статус</p>
                      <Badge className={getStatusBadge(selectedUser.status).className} data-testid="badge-detail-status">
                        {getStatusBadge(selectedUser.status).text}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {selectedUser.onboarding && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Данные организации и оплата</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Тип лица</p>
                        <p className="font-medium" data-testid="text-detail-entity">{selectedUser.onboarding.entityType === "legal" ? "Юридическое" : "Физическое"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Название компании</p>
                        <p className="font-medium" data-testid="text-detail-company">{selectedUser.onboarding.companyName || "—"}</p>
                      </div>
                      {selectedUser.onboarding.inn && (
                        <div>
                          <p className="text-sm text-muted-foreground">ИНН</p>
                          <p className="font-medium" data-testid="text-detail-inn">{selectedUser.onboarding.inn}</p>
                        </div>
                      )}
                      {selectedUser.onboarding.address && (
                        <div>
                          <p className="text-sm text-muted-foreground">Адрес</p>
                          <p className="font-medium" data-testid="text-detail-address">{selectedUser.onboarding.address}</p>
                        </div>
                      )}
                    </div>

                    {selectedUser.onboarding.paymentType && (
                      <div className="border-t pt-4">
                        <p className="text-sm text-muted-foreground mb-2">Информация об оплате</p>
                        <div className="flex items-center gap-4">
                          <Badge 
                            variant="outline" 
                            className={selectedUser.onboarding.paymentType === "full" ? "bg-chart-3/10" : "bg-chart-4/10"}
                            data-testid="badge-detail-payment"
                          >
                            {selectedUser.onboarding.paymentType === "full" ? "Полная оплата (150,000 сом)" : "Предоплата"}
                          </Badge>
                          {selectedUser.onboarding.paymentType === "prepayment" && selectedUser.onboarding.prepaymentAmount && (
                            <p className="text-sm font-medium" data-testid="text-detail-amount">
                              Сумма: {selectedUser.onboarding.prepaymentAmount.toLocaleString()} сом
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Подтверждение выхода</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите выйти из системы?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-logout">Отмена</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                logoutMutation.mutate();
                setLogoutDialogOpen(false);
              }}
              data-testid="button-confirm-logout"
            >
              Выйти
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
