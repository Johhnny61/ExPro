import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, MapPin, Clock, Download, Edit, QrCode as QrCodeIcon, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export default function UserDashboard() {
  const [, setLocation] = useLocation();
  //todo: remove mock functionality
  const user = {
    fullName: "Иванов Иван Иванович",
    email: "ivan@example.com",
    phone: "+7 (999) 123-45-67",
    role: "ВИП Гость",
    status: "Подтверждён",
    company: "ООО 'Технологии'",
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">EventPro</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setLocation("/")} data-testid="button-logout">
              <LogOut className="h-4 w-4 mr-2" />
              Выход
            </Button>
            <Avatar className="h-9 w-9">
              <AvatarFallback>ИИ</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Личный кабинет</h2>
          <p className="text-muted-foreground">Добро пожаловать, {user.fullName}</p>
        </div>

        <Tabs defaultValue="ticket" className="space-y-6">
          <TabsList>
            <TabsTrigger value="ticket" data-testid="tab-ticket">Билет</TabsTrigger>
            <TabsTrigger value="event" data-testid="tab-event">Мероприятие</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">Профиль</TabsTrigger>
          </TabsList>

          <TabsContent value="ticket" className="space-y-6">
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
                  <div className="w-64 h-64 bg-muted border-2 border-dashed rounded-lg flex items-center justify-center">
                    <span className="text-muted-foreground font-mono text-sm">QR CODE</span>
                  </div>
                </div>
                <div className="space-y-2 text-center">
                  <p className="font-semibold text-lg">{user.fullName}</p>
                  <Badge variant="outline" className="bg-chart-2 text-white border-chart-2" data-testid="badge-role">
                    {user.role}
                  </Badge>
                  <p className="text-sm text-muted-foreground">ID: #EVT2025-12345</p>
                </div>
                <Button className="w-full" variant="outline" data-testid="button-download-ticket">
                  <Download className="h-4 w-4 mr-2" />
                  Скачать билет
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="event" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Международный Бизнес Форум 2025</CardTitle>
                <CardDescription>15-17 Марта 2025</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Место проведения</p>
                      <p className="text-muted-foreground">Конгресс-центр "Экспофорум", Санкт-Петербург</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Даты допуска</p>
                      <p className="text-muted-foreground">15 марта - 17 марта (все дни)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Время</p>
                      <p className="text-muted-foreground">09:00 - 18:00 ежедневно</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="font-semibold mb-4">Программа мероприятия</h4>
                  <div className="space-y-3">
                    <div className="flex gap-4 items-start">
                      <Badge variant="outline" className="min-w-[80px]">09:00</Badge>
                      <div>
                        <p className="font-medium">Регистрация участников</p>
                        <p className="text-sm text-muted-foreground">Главный холл</p>
                      </div>
                    </div>
                    <div className="flex gap-4 items-start">
                      <Badge variant="outline" className="min-w-[80px]">10:00</Badge>
                      <div>
                        <p className="font-medium">Открытие форума</p>
                        <p className="text-sm text-muted-foreground">Конференц-зал А</p>
                      </div>
                    </div>
                    <div className="flex gap-4 items-start">
                      <Badge variant="outline" className="min-w-[80px]">12:00</Badge>
                      <div>
                        <p className="font-medium">Панельная дискуссия</p>
                        <p className="text-sm text-muted-foreground">Зал Б</p>
                      </div>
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
                <Button variant="outline" size="sm" data-testid="button-edit-profile">
                  <Edit className="h-4 w-4 mr-2" />
                  Редактировать
                </Button>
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
                  <div>
                    <p className="text-sm text-muted-foreground">Телефон</p>
                    <p className="font-medium" data-testid="text-phone">{user.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Роль</p>
                    <Badge className="mt-1" data-testid="badge-user-role">{user.role}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Компания</p>
                    <p className="font-medium" data-testid="text-company">{user.company}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Статус</p>
                    <Badge variant="outline" className="mt-1 bg-chart-3 text-white border-chart-3" data-testid="badge-status">
                      {user.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Другие участники от вашей компании</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>ПП</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">Петров Петр Петрович</p>
                        <p className="text-sm text-muted-foreground">Менеджер</p>
                      </div>
                    </div>
                    <Badge variant="outline" data-testid="badge-participant-status-0">Подтверждён</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>СС</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">Сидоров Сидор Сидорович</p>
                        <p className="text-sm text-muted-foreground">Директор</p>
                      </div>
                    </div>
                    <Badge variant="outline" data-testid="badge-participant-status-1">Подтверждён</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
