import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Scan, CheckCircle2, XCircle, User, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export default function VolunteerScanner() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [scanResult, setScanResult] = useState<"success" | "error" | null>(null);

  //todo: remove mock functionality
  const participants = [
    { id: "1", name: "Иванов Иван Иванович", role: "ВИП Гость", status: "valid", scanned: false },
    { id: "2", name: "Петров Петр Петрович", role: "Экспонент", status: "valid", scanned: true },
    { id: "3", name: "Сидоров Сидор Сидорович", role: "Спикер", status: "valid", scanned: false },
  ];

  const handleScan = () => {
    const result = Math.random() > 0.3 ? "success" : "error";
    setScanResult(result);
    console.log("QR code scanned:", result);
    setTimeout(() => setScanResult(null), 3000);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">EventPro Волонтёр</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setLocation("/")} data-testid="button-logout">
              <LogOut className="h-4 w-4 mr-2" />
              Выход
            </Button>
            <Avatar className="h-9 w-9">
              <AvatarFallback>ВЛ</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Сканирование билетов</h2>
          <p className="text-muted-foreground">Проверка участников на входе</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Сканер QR-кодов</CardTitle>
              <CardDescription>Наведите камеру на QR-код билета</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                {scanResult === null && (
                  <div className="text-center">
                    <Scan className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">Готов к сканированию</p>
                  </div>
                )}
                {scanResult === "success" && (
                  <div className="absolute inset-0 bg-chart-3/20 flex items-center justify-center">
                    <div className="text-center">
                      <CheckCircle2 className="h-24 w-24 mx-auto mb-4 text-chart-3" />
                      <p className="text-2xl font-bold text-chart-3">Билет действителен!</p>
                      <p className="text-muted-foreground mt-2">Иванов Иван Иванович</p>
                      <Badge className="mt-2 bg-chart-2 text-white">ВИП Гость</Badge>
                    </div>
                  </div>
                )}
                {scanResult === "error" && (
                  <div className="absolute inset-0 bg-destructive/20 flex items-center justify-center">
                    <div className="text-center">
                      <XCircle className="h-24 w-24 mx-auto mb-4 text-destructive" />
                      <p className="text-2xl font-bold text-destructive">Билет недействителен</p>
                      <p className="text-muted-foreground mt-2">Обратитесь к администратору</p>
                    </div>
                  </div>
                )}
              </div>
              <Button className="w-full" onClick={handleScan} data-testid="button-scan">
                <Scan className="h-4 w-4 mr-2" />
                Сканировать билет
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Список участников</CardTitle>
              <CardDescription>Быстрый поиск по имени</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Поиск участника..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-participant"
                />
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                    data-testid={`participant-${participant.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{participant.name}</p>
                        <Badge variant="outline" className="mt-1 text-xs">{participant.role}</Badge>
                      </div>
                    </div>
                    {participant.scanned ? (
                      <CheckCircle2 className="h-5 w-5 text-chart-3" data-testid={`status-scanned-${participant.id}`} />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" data-testid={`status-pending-${participant.id}`} />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Статистика</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-3xl font-bold text-chart-3" data-testid="stat-checked-in">128</p>
                <p className="text-sm text-muted-foreground">Зарегистрировано</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-muted-foreground" data-testid="stat-pending">106</p>
                <p className="text-sm text-muted-foreground">Ожидают</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-foreground" data-testid="stat-total">234</p>
                <p className="text-sm text-muted-foreground">Всего</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
