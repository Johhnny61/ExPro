import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, CheckCircle2, QrCode } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const roles = [
  { id: "guest", name: "Гость", color: "bg-chart-5" },
  { id: "vip-guest", name: "ВИП Гость", color: "bg-chart-2" },
  { id: "exhibitor", name: "Экспонент", color: "bg-chart-3" },
  { id: "vip-exhibitor", name: "ВИП Экспонент", color: "bg-chart-2" },
  { id: "client", name: "Заказчик", color: "bg-chart-3" },
  { id: "vip-client", name: "ВИП Заказчик", color: "bg-chart-2" },
  { id: "speaker", name: "Спикер", color: "bg-chart-1" },
  { id: "volunteer", name: "Волонтёр", color: "bg-chart-3" },
];

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [formData, setFormData] = useState({ fullName: "", email: "", phone: "", password: "" });

  const registerMutation = useMutation({
    mutationFn: async (data: typeof formData & { role: string }) => {
      const res = await apiRequest("POST", "/api/register", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Регистрация успешна",
        description: "Переходим к заполнению данных"
      });
      setLocation("/onboarding");
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка регистрации",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleRegister = () => {
    if (!selectedRole) {
      toast({
        title: "Выберите роль",
        description: "Пожалуйста, выберите тип участия",
        variant: "destructive"
      });
      return;
    }

    if (!formData.fullName || !formData.email || !formData.password) {
      toast({
        title: "Заполните все поля",
        description: "Все поля обязательны для заполнения",
        variant: "destructive"
      });
      return;
    }

    registerMutation.mutate({ ...formData, role: selectedRole });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 w-full z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">EventPro</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="outline" onClick={() => setLocation("/login")} data-testid="button-login">Вход</Button>
          </div>
        </div>
      </header>

      <main className="pt-16">
        <section className="relative h-[600px] flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-chart-2/10">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4djI0YzAgMS4xLS45IDItMiAySDZjLTEuMSAwLTItLjktMi0yVjE4YzAtMS4xLjktMiAyLTJoMjhjMS4xIDAgMiAuOSAyIDJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-10"></div>
          <div className="relative max-w-4xl mx-auto text-center px-4">
            <Badge className="mb-4 bg-primary text-primary-foreground" data-testid="badge-event-date">15-17 Марта 2025</Badge>
            <h2 className="text-5xl font-bold mb-6">Международный Бизнес Форум</h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Присоединяйтесь к ведущему мероприятию для профессионалов. Регистрация открыта для всех категорий участников.
            </p>
            <div className="flex flex-wrap gap-8 justify-center text-left">
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-semibold">3 дня</p>
                  <p className="text-sm text-muted-foreground">Мероприятие</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-chart-2" />
                <div>
                  <p className="font-semibold">500+ участников</p>
                  <p className="text-sm text-muted-foreground">Ожидается</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-chart-3" />
                <div>
                  <p className="font-semibold">Сертификат</p>
                  <p className="text-sm text-muted-foreground">Для участников</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-card" id="register">
          <div className="container mx-auto px-4 max-w-6xl">
            <h3 className="text-3xl font-bold text-center mb-12">Выберите тип участия</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              {roles.map((role) => (
                <Card
                  key={role.id}
                  className={`cursor-pointer transition-all hover-elevate ${
                    selectedRole === role.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setSelectedRole(role.id)}
                  data-testid={`card-role-${role.id}`}
                >
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg ${role.color} mb-3`}></div>
                    <CardTitle className="text-lg">{role.name}</CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>

            {selectedRole && (
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle>Регистрация</CardTitle>
                  <CardDescription>
                    Заполните данные для регистрации в качестве{" "}
                    {roles.find((r) => r.id === selectedRole)?.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">ФИО</Label>
                    <Input
                      id="fullName"
                      placeholder="Иванов Иван Иванович"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      data-testid="input-fullname"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="ivan@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      data-testid="input-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Номер телефона (необязательно)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+7 (999) 123-45-67"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Пароль</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Минимум 6 символов"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      data-testid="input-password"
                    />
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={handleRegister} 
                    disabled={!selectedRole || registerMutation.isPending}
                    data-testid="button-submit-registration"
                  >
                    {registerMutation.isPending ? "Регистрация..." : "Продолжить регистрацию"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <QrCode className="h-16 w-16 mx-auto mb-6 text-primary" />
            <h3 className="text-3xl font-bold mb-4">Цифровые билеты</h3>
            <p className="text-lg text-muted-foreground">
              После подтверждения регистрации вы получите персональный QR-билет на email.
              Просто покажите его волонтёрам на входе.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 bg-card">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 EventPro. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}
