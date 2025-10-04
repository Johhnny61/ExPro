import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type RoleType = "exhibitor" | "vip-exhibitor" | "client" | "vip-client" | "speaker";

interface RoleConfig {
  name: string;
  description: string;
  price?: string;
  needsTZ?: boolean;
}

const roleConfigs: Record<RoleType, RoleConfig> = {
  "exhibitor": {
    name: "Экспонент",
    description: "Представьте свою продукцию на выставке",
    price: "150,000 сом"
  },
  "vip-exhibitor": {
    name: "ВИП Экспонент",
    description: "Премиум место и дополнительные привилегии",
    price: "250,000 сом"
  },
  "client": {
    name: "Заказчик",
    description: "Найдите партнёров для вашего бизнеса",
  },
  "vip-client": {
    name: "ВИП Заказчик",
    description: "Индивидуальный подбор поставщиков",
    needsTZ: true
  },
  "speaker": {
    name: "Спикер",
    description: "Выступите на нашем мероприятии"
  }
};

export default function SpecialRegister() {
  const [, params] = useRoute("/register/:role");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const role = params?.role as RoleType;
  const config = roleConfigs[role];

  const [formData, setFormData] = useState({ 
    fullName: "", 
    email: "", 
    phone: "", 
    password: "",
    productDescription: "",
    quantity: "",
    fabricDetails: ""
  });

  useEffect(() => {
    if (!config) {
      setLocation("/");
    }
  }, [config, setLocation]);

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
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
    if (!formData.fullName || !formData.email || !formData.password) {
      toast({
        title: "Заполните все поля",
        description: "ФИО, email и пароль обязательны",
        variant: "destructive"
      });
      return;
    }

    if (config?.needsTZ && !formData.productDescription) {
      toast({
        title: "Заполните техническое задание",
        description: "Для ВИП заказчиков обязательно описание изделия",
        variant: "destructive"
      });
      return;
    }

    registerMutation.mutate({ 
      ...formData, 
      role,
      notes: config?.needsTZ ? `Изделие: ${formData.productDescription}, Количество: ${formData.quantity}, Ткань: ${formData.fabricDetails}` : undefined
    });
  };

  if (!config) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 w-full z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">ExPro</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="outline" onClick={() => setLocation("/login")} data-testid="button-login">Вход</Button>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-primary text-primary-foreground">{config.name}</Badge>
            <h2 className="text-3xl font-bold mb-3">Специальная регистрация</h2>
            <p className="text-muted-foreground">{config.description}</p>
            {config.price && (
              <div className="mt-4">
                <p className="text-2xl font-bold text-primary">{config.price}</p>
                <p className="text-sm text-muted-foreground">Стоимость участия</p>
              </div>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Регистрация</CardTitle>
              <CardDescription>
                Заполните данные для регистрации в качестве {config.name}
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
                <Label htmlFor="phone">Номер телефона</Label>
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

              {config.needsTZ && (
                <>
                  <div className="border-t pt-4 mt-6">
                    <h3 className="font-semibold mb-4">Техническое задание на образец</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="productDescription">Описание изделия *</Label>
                    <Textarea
                      id="productDescription"
                      placeholder="Опишите, что именно вы ищете"
                      value={formData.productDescription}
                      onChange={(e) => setFormData({ ...formData, productDescription: e.target.value })}
                      data-testid="input-product-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Количество</Label>
                    <Input
                      id="quantity"
                      placeholder="Например: 1000 шт"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      data-testid="input-quantity"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fabricDetails">Ткань и детали</Label>
                    <Textarea
                      id="fabricDetails"
                      placeholder="Укажите предпочтения по ткани, лекалу и другим деталям"
                      value={formData.fabricDetails}
                      onChange={(e) => setFormData({ ...formData, fabricDetails: e.target.value })}
                      data-testid="input-fabric-details"
                    />
                  </div>
                </>
              )}

              <Button 
                className="w-full" 
                onClick={handleRegister} 
                disabled={registerMutation.isPending}
                data-testid="button-submit-registration"
              >
                {registerMutation.isPending ? "Регистрация..." : "Продолжить регистрацию"}
              </Button>

              {!config.price && (
                <p className="text-sm text-center text-muted-foreground">
                  Участие бесплатное
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t py-8 bg-card">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 Asia EXPO. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}
