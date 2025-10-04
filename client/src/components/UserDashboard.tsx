import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Calendar, MapPin, Clock, Download, Edit, QrCode as QrCodeIcon, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import QRCode from "qrcode";

export default function UserDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const { data: userData } = useQuery<any>({
    queryKey: ["/api/user"],
    retry: false
  });

  const { data: ticketData } = useQuery<any>({
    queryKey: ["/api/ticket"],
    retry: false,
    enabled: !!userData
  });

  const { data: eventData } = useQuery<any>({
    queryKey: ["/api/events/active"],
    retry: false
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

  useEffect(() => {
    if (ticketData?.ticket?.qrCode) {
      QRCode.toDataURL(ticketData.ticket.qrCode, {
        width: 256,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF"
        }
      }).then(setQrCodeUrl).catch(console.error);
    }
  }, [ticketData]);

  if (!userData?.user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Требуется авторизация</CardTitle>
            <CardDescription>Пожалуйста, войдите в систему</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/login")} className="w-full">Войти</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const user = userData.user;
  const ticket = ticketData?.ticket;
  const event = eventData?.event;

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { text: string; variant: "default" | "secondary" | "destructive" }> = {
      pending: { text: "Ожидает", variant: "secondary" },
      pending_approval: { text: "На проверке", variant: "default" },
      approved: { text: "Подтверждён", variant: "default" },
      rejected: { text: "Отклонён", variant: "destructive" }
    };
    return variants[status] || variants.pending;
  };

  const statusBadge = getStatusBadge(user.status);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">ExPro</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setLogoutDialogOpen(true)} data-testid="button-logout">
              <LogOut className="h-4 w-4 mr-2" />
              Выход
            </Button>
            <Avatar className="h-9 w-9">
              <AvatarFallback>{user.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Личный кабинет</h2>
          <p className="text-muted-foreground">Добро пожаловать, {user.fullName}</p>
          <Badge className="mt-2" variant={statusBadge.variant}>{statusBadge.text}</Badge>
        </div>

        {user.status === "pending_approval" && (
          <Card className="mb-6 border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <p className="text-sm">
                Ваша заявка на рассмотрении у администратора. Вы получите уведомление после проверки.
              </p>
            </CardContent>
          </Card>
        )}

        {user.status === "approved" && !ticket && (
          <Card className="mb-6 border-primary/50 bg-primary/5">
            <CardContent className="pt-6 flex items-center justify-between">
              <p className="text-sm">
                Ваша заявка одобрена! Пожалуйста, добавьте информацию об участниках для получения билета.
              </p>
              <Button onClick={() => setLocation("/onboarding")} data-testid="button-add-participants">
                Добавить участников
              </Button>
            </CardContent>
          </Card>
        )}

        {user.status === "rejected" && (
          <Card className="mb-6 border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">
                Ваша заявка была отклонена. Пожалуйста, свяжитесь с администратором для уточнения деталей.
              </p>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="ticket" className="space-y-6">
          <TabsList>
            <TabsTrigger value="ticket" data-testid="tab-ticket">Билет</TabsTrigger>
            <TabsTrigger value="event" data-testid="tab-event">Мероприятие</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">Профиль</TabsTrigger>
          </TabsList>

          <TabsContent value="ticket" className="space-y-6">
            {ticket ? (
              <Card className="max-w-md mx-auto">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <QrCodeIcon className="h-5 w-5" />
                    Ваш билет
                  </CardTitle>
                  <CardDescription>Покажите этот QR-код на входе</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-center p-8 bg-white rounded-lg">
                    {qrCodeUrl ? (
                      <img src={qrCodeUrl} alt="QR Code" className="w-64 h-64" />
                    ) : (
                      <div className="w-64 h-64 bg-muted border-2 border-dashed rounded-lg flex items-center justify-center">
                        <span className="text-muted-foreground">Загрузка...</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 text-center">
                    <p className="font-semibold text-lg">{user.fullName}</p>
                    <Badge variant="outline" className="bg-chart-2 text-white border-chart-2" data-testid="badge-role">
                      {user.role}
                    </Badge>
                    <p className="text-sm text-muted-foreground font-mono">ID: {ticket.id}</p>
                  </div>
                  <Button 
                    className="w-full" 
                    variant="outline" 
                    onClick={() => {
                      if (qrCodeUrl) {
                        const link = document.createElement('a');
                        link.href = qrCodeUrl;
                        link.download = `ticket-${ticket.id}.png`;
                        link.click();
                      }
                    }}
                    data-testid="button-download-ticket"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Скачать билет
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="max-w-md mx-auto">
                <CardHeader>
                  <CardTitle>Билет ещё не выдан</CardTitle>
                  <CardDescription>
                    {user.status === "pending_approval" 
                      ? "Билет будет доступен после одобрения вашей заявки администратором"
                      : "Пожалуйста, завершите процесс регистрации"}
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="event" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{event?.name || "Мероприятие"}</CardTitle>
                <CardDescription>
                  {event?.startDate && event?.endDate 
                    ? `${new Date(event.startDate).toLocaleDateString('ru-RU')} - ${new Date(event.endDate).toLocaleDateString('ru-RU')}`
                    : "Информация о датах скоро появится"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {event?.location && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <p className="font-medium">Место проведения</p>
                        <p className="text-muted-foreground">{event.location}</p>
                      </div>
                    </div>
                  )}
                  {event?.description && (
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <p className="font-medium">Описание</p>
                        <p className="text-muted-foreground">{event.description}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Время</p>
                      <p className="text-muted-foreground">09:00 - 18:00 ежедневно</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Личные данные</CardTitle>
                  <CardDescription>Информация о вашем профиле</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">ФИО</p>
                    <p className="font-medium" data-testid="text-fullname">{user.fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium" data-testid="text-email">{user.email}</p>
                  </div>
                  {user.phone && (
                    <div>
                      <p className="text-sm text-muted-foreground">Телефон</p>
                      <p className="font-medium" data-testid="text-phone">{user.phone}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Роль</p>
                    <Badge className="mt-1" data-testid="badge-user-role">{user.role}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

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
