import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Calendar, CheckCircle2, Clock, Search, Plus, Settings, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  //todo: remove mock functionality
  const stats = [
    { label: "Всего участников", value: "234", icon: Users, color: "text-chart-1" },
    { label: "Ожидают проверки", value: "12", icon: Clock, color: "text-chart-4" },
    { label: "Подтверждено", value: "198", icon: CheckCircle2, color: "text-chart-3" },
    { label: "Дней до события", value: "45", icon: Calendar, color: "text-chart-2" },
  ];

  const participants = [
    { id: "1", name: "Иванов Иван Иванович", email: "ivan@example.com", role: "ВИП Гость", status: "Подтверждён", stage: "3/3" },
    { id: "2", name: "Петров Петр Петрович", email: "petr@example.com", role: "Экспонент", status: "Ожидает", stage: "2/3" },
    { id: "3", name: "Сидоров Сидор Сидорович", email: "sidor@example.com", role: "Спикер", status: "Подтверждён", stage: "3/3" },
    { id: "4", name: "Алексеев Алексей Алексеевич", email: "alex@example.com", role: "Гость", status: "Ожидает", stage: "1/3" },
  ];

  const handleApprove = (id: string) => {
    console.log("Approve participant:", id);
  };

  const handleReject = (id: string) => {
    console.log("Reject participant:", id);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">EventPro Admin</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setLocation("/")} data-testid="button-logout">
              <LogOut className="h-4 w-4 mr-2" />
              Выход
            </Button>
            <Avatar className="h-9 w-9">
              <AvatarFallback>АД</AvatarFallback>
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
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
            <TabsTrigger value="events" data-testid="tab-events">Мероприятия</TabsTrigger>
            <TabsTrigger value="roles" data-testid="tab-roles">Роли</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Настройки</TabsTrigger>
          </TabsList>

          <TabsContent value="participants" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Список участников</CardTitle>
                    <CardDescription>Управление заявками и статусами участников</CardDescription>
                  </div>
                  <Button data-testid="button-add-participant">
                    <Plus className="h-4 w-4 mr-2" />
                    Добавить участника
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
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

                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Участник</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Роль</TableHead>
                        <TableHead>Этап</TableHead>
                        <TableHead>Статус</TableHead>
                        <TableHead className="text-right">Действия</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {participants.map((participant) => (
                        <TableRow key={participant.id}>
                          <TableCell className="font-medium" data-testid={`text-participant-name-${participant.id}`}>
                            {participant.name}
                          </TableCell>
                          <TableCell data-testid={`text-participant-email-${participant.id}`}>{participant.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline" data-testid={`badge-participant-role-${participant.id}`}>{participant.role}</Badge>
                          </TableCell>
                          <TableCell data-testid={`text-participant-stage-${participant.id}`}>{participant.stage}</TableCell>
                          <TableCell>
                            <Badge
                              className={participant.status === "Подтверждён" ? "bg-chart-3 text-white" : "bg-chart-4 text-white"}
                              data-testid={`badge-participant-status-${participant.id}`}
                            >
                              {participant.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleApprove(participant.id)}
                                data-testid={`button-approve-${participant.id}`}
                              >
                                Одобрить
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleReject(participant.id)}
                                data-testid={`button-reject-${participant.id}`}
                              >
                                Отклонить
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Мероприятия</CardTitle>
                    <CardDescription>Создание и управление мероприятиями</CardDescription>
                  </div>
                  <Button data-testid="button-create-event">
                    <Plus className="h-4 w-4 mr-2" />
                    Создать мероприятие
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Card className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-lg">Международный Бизнес Форум 2025</h4>
                      <p className="text-sm text-muted-foreground">15-17 Марта 2025</p>
                      <div className="flex gap-2">
                        <Badge data-testid="badge-event-status">Активно</Badge>
                        <Badge variant="outline" data-testid="badge-event-participants">234 участника</Badge>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" data-testid="button-edit-event">
                      <Settings className="h-4 w-4 mr-2" />
                      Настройки
                    </Button>
                  </div>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Управление ролями</CardTitle>
                    <CardDescription>Настройка ролей, цен и прав доступа</CardDescription>
                  </div>
                  <Button data-testid="button-create-role">
                    <Plus className="h-4 w-4 mr-2" />
                    Создать роль
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {["Гость", "ВИП Гость", "Экспонент", "Спикер"].map((role, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{role}</h4>
                          <p className="text-sm text-muted-foreground">
                            {i % 2 === 0 ? "5,000 ₽" : "15,000 ₽"} • Доступ: все дни
                          </p>
                        </div>
                        <Button variant="outline" size="sm" data-testid={`button-edit-role-${i}`}>
                          Настроить
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Настройки этапов онбординга</CardTitle>
                <CardDescription>Управление формами регистрации для каждой роли</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Здесь администратор может настраивать этапы онбординга, добавлять и удалять поля форм.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
