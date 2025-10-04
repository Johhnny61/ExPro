import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { Search, Scan, CheckCircle2, XCircle, User, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function VolunteerScanner() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [scannedTicket, setScannedTicket] = useState<any>(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const { data: userData } = useQuery<any>({
    queryKey: ["/api/user"],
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

  const scanTicketMutation = useMutation({
    mutationFn: async (qrCode: string) => {
      const res = await apiRequest("GET", `/api/volunteer/ticket/${qrCode}`, undefined);
      return res.json();
    },
    onSuccess: (data) => {
      setScannedTicket(data);
      if (data.ticket.isScanned) {
        toast({
          title: "Билет уже отсканирован",
          description: `Отсканирован: ${new Date(data.ticket.scannedAt).toLocaleString('ru-RU')}`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Билет найден",
          description: `Участник: ${data.user?.fullName || 'Неизвестно'}`
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Билет не найден",
        description: error.message,
        variant: "destructive"
      });
      setScannedTicket(null);
    }
  });

  const markScannedMutation = useMutation({
    mutationFn: async (ticketId: string) => {
      const res = await apiRequest("POST", `/api/volunteer/scan/${ticketId}`, {});
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Билет отсканирован",
        description: "Участник зарегистрирован на входе"
      });
      setScannedTicket(null);
      setSearchQuery("");
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка сканирования",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  if (!userData?.user || userData.user.role !== "volunteer") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Доступ запрещён</CardTitle>
            <CardDescription>Эта страница доступна только волонтёрам</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} className="w-full">На главную</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSearch = () => {
    if (searchQuery.trim()) {
      scanTicketMutation.mutate(searchQuery.trim());
    }
  };

  const handleScan = () => {
    if (scannedTicket?.ticket && !scannedTicket.ticket.isScanned && !markScannedMutation.isPending) {
      markScannedMutation.mutate(scannedTicket.ticket.id);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">ExPro Волонтёр</h1>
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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Сканирование билетов</h2>
          <p className="text-muted-foreground">Проверка участников на входе</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scan className="h-5 w-5" />
              Поиск билета
            </CardTitle>
            <CardDescription>Введите код билета или отсканируйте QR-код</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Введите код билета..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  data-testid="input-search-ticket"
                />
              </div>
              <Button 
                onClick={handleSearch}
                disabled={scanTicketMutation.isPending}
                data-testid="button-search-ticket"
              >
                {scanTicketMutation.isPending ? "Поиск..." : "Найти"}
              </Button>
            </div>

            <div className="flex items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
              <div className="text-center">
                <Scan className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  QR-сканер (функционал будет добавлен)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {scannedTicket && (
          <Card className={scannedTicket.ticket.isScanned ? "border-destructive/50" : "border-chart-3/50"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {scannedTicket.ticket.isScanned ? (
                  <>
                    <XCircle className="h-5 w-5 text-destructive" />
                    Билет уже использован
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-chart-3" />
                    Билет действителен
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-xl">
                    {scannedTicket.user?.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || 'UK'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold text-lg">{scannedTicket.user?.fullName || 'Неизвестно'}</p>
                  <p className="text-sm text-muted-foreground">{scannedTicket.user?.email || 'Нет email'}</p>
                  <Badge className="mt-1">{scannedTicket.user?.role || 'Неизвестная роль'}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">ID билета</p>
                  <p className="font-mono text-sm">{scannedTicket.ticket.id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Статус</p>
                  <p className="font-medium">
                    {scannedTicket.ticket.isScanned ? "Отсканирован" : "Готов к сканированию"}
                  </p>
                </div>
              </div>

              {scannedTicket.ticket.isScanned && scannedTicket.ticket.scannedAt && (
                <div className="pt-2">
                  <p className="text-sm text-muted-foreground">Время сканирования</p>
                  <p className="font-medium">{new Date(scannedTicket.ticket.scannedAt).toLocaleString('ru-RU')}</p>
                </div>
              )}

              {!scannedTicket.ticket.isScanned && (
                <Button 
                  className="w-full" 
                  onClick={handleScan}
                  disabled={markScannedMutation.isPending}
                  data-testid="button-scan-ticket"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  {markScannedMutation.isPending ? "Сканирование..." : "Отсканировать билет"}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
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
