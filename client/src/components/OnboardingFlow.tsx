import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import QRCode from "qrcode";

export default function OnboardingFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [entityType, setEntityType] = useState("legal");
  const [companyName, setCompanyName] = useState("");
  const [inn, setInn] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentType, setPaymentType] = useState<"full" | "prepayment">("full");
  const [prepaymentAmount, setPrepaymentAmount] = useState("");
  const [paymentQrCode, setPaymentQrCode] = useState("");
  const [participants, setParticipants] = useState([{ fullName: "", email: "", phone: "", position: "" }]);

  const { data: onboardingData } = useQuery<any>({
    queryKey: ["/api/onboarding"],
    retry: false
  });

  const { data: userData } = useQuery<any>({
    queryKey: ["/api/user"],
    retry: false
  });

  useEffect(() => {
    if (onboardingData?.onboarding) {
      const ob = onboardingData.onboarding;
      setCurrentStep(ob.currentStep || 1);
      setEntityType(ob.entityType || "legal");
      setCompanyName(ob.companyName || "");
      setInn(ob.inn || "");
      setAddress(ob.address || "");
      setNotes(ob.notes || "");
      setPaymentType(ob.paymentType || "full");
      setPrepaymentAmount(ob.prepaymentAmount?.toString() || "");
      setPaymentQrCode(ob.paymentQrCode || "");
    }
    if (onboardingData?.participants && onboardingData.participants.length > 0) {
      setParticipants(onboardingData.participants);
    }
  }, [onboardingData]);

  useEffect(() => {
    const generateQrCode = async () => {
      const userData = await queryClient.fetchQuery({ queryKey: ["/api/user"] }) as any;
      if (!userData?.user) return;

      const amount = paymentType === 'full' ? '150000' : prepaymentAmount || '0';
      const paymentData = `ExPro Payment|User:${userData.user.id}|Amount:${amount} сом|Type:${paymentType}`;
      
      try {
        const qrDataUrl = await QRCode.toDataURL(paymentData, {
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        });
        setPaymentQrCode(qrDataUrl);
      } catch (error) {
        console.error("Error generating QR code:", error);
      }
    };

    if (currentStep === 2) {
      generateQrCode();
    }
  }, [currentStep, paymentType, prepaymentAmount]);

  const updateOnboardingMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("PUT", "/api/onboarding", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка сохранения",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const addParticipantMutation = useMutation({
    mutationFn: async (participant: any) => {
      const res = await apiRequest("POST", "/api/participants", participant);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding"] });
      toast({
        title: "Участник добавлен"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка добавления участника",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const addParticipant = () => {
    if (participants.length < 3) {
      setParticipants([...participants, { fullName: "", email: "", phone: "", position: "" }]);
    }
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!companyName || !inn) {
        toast({
          title: "Заполните все поля",
          description: "Пожалуйста, укажите название и ИНН",
          variant: "destructive"
        });
        return;
      }
      const data: any = { 
        currentStep: 2,
        entityType,
        companyName,
        inn,
        notes 
      };

      try {
        await updateOnboardingMutation.mutateAsync(data);
        setCurrentStep(2);
      } catch (error) {
        console.error("Error updating onboarding:", error);
      }
    } else if (currentStep === 2) {
      if (paymentType === 'prepayment' && (!prepaymentAmount || parseInt(prepaymentAmount) <= 0)) {
        toast({
          title: "Укажите сумму предоплаты",
          description: "Необходимо указать корректную сумму предоплаты",
          variant: "destructive"
        });
        return;
      }

      try {
        await updateOnboardingMutation.mutateAsync({
          currentStep: 3,
          paymentType,
          prepaymentAmount: paymentType === 'prepayment' ? parseInt(prepaymentAmount) : null,
          paymentQrCode,
          address,
          submitForApproval: true
        });

        toast({
          title: "Заявка отправлена",
          description: "Ожидайте подтверждения администратора"
        });

        setLocation("/dashboard");
      } catch (error) {
        console.error("Error updating onboarding:", error);
      }
    }
  };

  const handleComplete = async () => {
    if (participants.length === 0 || !participants[0].fullName || !participants[0].email) {
      toast({
        title: "Добавьте хотя бы одного участника",
        description: "Необходимо заполнить данные участника",
        variant: "destructive"
      });
      return;
    }

    try {
      for (const participant of participants) {
        if (participant.fullName && participant.email) {
          await addParticipantMutation.mutateAsync(participant);
        }
      }

      await updateOnboardingMutation.mutateAsync({ 
        currentStep: 3,
        address,
        completed: true
      });

      toast({
        title: "Заявка отправлена",
        description: "Ожидайте подтверждения администратора"
      });

      setLocation("/dashboard");
    } catch (error) {
      console.error("Error completing onboarding:", error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !updateOnboardingMutation.isPending && !addParticipantMutation.isPending) {
      if (currentStep < totalSteps) {
        handleNext();
      } else {
        handleComplete();
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Регистрация участника</h2>
            <Badge variant="outline" data-testid="badge-step">Шаг {currentStep} из {totalSteps}</Badge>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-onboarding" />
          <div className="flex justify-between mt-2">
            <span className={`text-sm ${currentStep >= 1 ? "text-primary font-medium" : "text-muted-foreground"}`}>Данные</span>
            <span className={`text-sm ${currentStep >= 2 ? "text-primary font-medium" : "text-muted-foreground"}`}>Оплата</span>
            <span className={`text-sm ${currentStep >= 3 ? "text-primary font-medium" : "text-muted-foreground"}`}>Участники</span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {currentStep === 1 && "Данные организации"}
              {currentStep === 2 && "Подтверждение оплаты"}
              {currentStep === 3 && "Информация об участниках"}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && "Укажите юридическую или физическую информацию"}
              {currentStep === 2 && "Загрузите чек об оплате для подтверждения"}
              {currentStep === 3 && "Добавьте данные участников (до 3 человек)"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentStep === 1 && (
              <>
                <RadioGroup value={entityType} onValueChange={setEntityType}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="legal" id="legal" data-testid="radio-legal" />
                    <Label htmlFor="legal">Юридическое лицо</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="individual" id="individual" data-testid="radio-individual" />
                    <Label htmlFor="individual">Физическое лицо</Label>
                  </div>
                </RadioGroup>

                {entityType === "legal" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="company">Название компании</Label>
                      <Input 
                        id="company" 
                        placeholder="ОсОО 'Название'" 
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        onKeyDown={handleKeyPress}
                        data-testid="input-company" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="inn">ИНН</Label>
                      <Input 
                        id="inn" 
                        placeholder="1234567890"
                        value={inn}
                        onChange={(e) => setInn(e.target.value)}
                        onKeyDown={handleKeyPress}
                        data-testid="input-inn" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="details">Реквизиты</Label>
                      <Textarea 
                        id="details" 
                        placeholder="Банковские реквизиты компании"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        data-testid="input-details" 
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="individualName">ФИО</Label>
                      <Input 
                        id="individualName" 
                        placeholder="Иванов Иван Иванович"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        onKeyDown={handleKeyPress}
                        data-testid="input-individual-name" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="passport">Номер паспорта</Label>
                      <Input 
                        id="passport" 
                        placeholder="ID1234567"
                        value={inn}
                        onChange={(e) => setInn(e.target.value)}
                        onKeyDown={handleKeyPress}
                        data-testid="input-passport" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="issued">Кем и когда выдан</Label>
                      <Textarea 
                        id="issued" 
                        placeholder="Выдан МКК 210112 от 01.01.2021"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        data-testid="input-issued" 
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {currentStep === 2 && (
              <>
                <RadioGroup value={paymentType} onValueChange={(value: "full" | "prepayment") => setPaymentType(value)}>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="full" id="payment-full" data-testid="radio-full-payment" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="payment-full" className="font-semibold cursor-pointer">Полная оплата</Label>
                        <p className="text-sm text-muted-foreground mt-1">150,000 сом</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="prepayment" id="payment-prepayment" data-testid="radio-prepayment" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="payment-prepayment" className="font-semibold cursor-pointer">Предоплата</Label>
                        <p className="text-sm text-muted-foreground mt-1">Укажите сумму предоплаты</p>
                        {paymentType === 'prepayment' && (
                          <div className="mt-3">
                            <Input 
                              type="number" 
                              placeholder="Введите сумму (сом)"
                              value={prepaymentAmount}
                              onChange={(e) => setPrepaymentAmount(e.target.value)}
                              onKeyDown={handleKeyPress}
                              min="1"
                              data-testid="input-prepayment-amount"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </RadioGroup>

                <div className="space-y-2">
                  <Label>QR-код для оплаты</Label>
                  <div className="flex items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
                    <div className="text-center">
                      {paymentQrCode ? (
                        <>
                          <img src={paymentQrCode} alt="QR код оплаты" className="w-48 h-48 mx-auto mb-4" />
                          <p className="text-sm text-muted-foreground">
                            {paymentType === 'full' ? 'Сумма: 150,000 сом' : `Сумма: ${prepaymentAmount || '0'} сом`}
                          </p>
                        </>
                      ) : (
                        <div className="w-48 h-48 bg-card border rounded-lg mx-auto mb-4 flex items-center justify-center">
                          <span className="text-muted-foreground">Генерация QR кода...</span>
                        </div>
                      )}
                      <p className="text-sm text-muted-foreground mt-2">Отсканируйте для оплаты</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receipt">Загрузить чек оплаты</Label>
                  <div className="flex items-center gap-4">
                    <Input id="receipt" type="file" accept="image/*,application/pdf" data-testid="input-receipt" />
                    <Button variant="outline" size="icon" data-testid="button-upload">
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">Поддерживаются: JPG, PNG, PDF (функционал загрузки будет добавлен)</p>
                </div>
              </>
            )}

            {currentStep === 3 && (
              <>
                {participants.map((participant, index) => (
                  <Card key={index} className="p-4">
                    <h4 className="font-semibold mb-4">Участник {index + 1}</h4>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor={`p-name-${index}`}>ФИО</Label>
                        <Input
                          id={`p-name-${index}`}
                          placeholder="Иванов Иван Иванович"
                          value={participant.fullName}
                          onChange={(e) => {
                            const updated = [...participants];
                            updated[index].fullName = e.target.value;
                            setParticipants(updated);
                          }}
                          onKeyDown={handleKeyPress}
                          data-testid={`input-participant-name-${index}`}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`p-email-${index}`}>Email</Label>
                          <Input
                            id={`p-email-${index}`}
                            type="email"
                            placeholder="ivan@example.com"
                            value={participant.email}
                            onChange={(e) => {
                              const updated = [...participants];
                              updated[index].email = e.target.value;
                              setParticipants(updated);
                            }}
                            onKeyDown={handleKeyPress}
                            data-testid={`input-participant-email-${index}`}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`p-phone-${index}`}>Телефон</Label>
                          <Input
                            id={`p-phone-${index}`}
                            type="tel"
                            placeholder="+7 (999) 123-45-67"
                            value={participant.phone}
                            onChange={(e) => {
                              const updated = [...participants];
                              updated[index].phone = e.target.value;
                              setParticipants(updated);
                            }}
                            onKeyDown={handleKeyPress}
                            data-testid={`input-participant-phone-${index}`}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`p-position-${index}`}>Должность</Label>
                        <Input
                          id={`p-position-${index}`}
                          placeholder="Менеджер"
                          value={participant.position}
                          onChange={(e) => {
                            const updated = [...participants];
                            updated[index].position = e.target.value;
                            setParticipants(updated);
                          }}
                          onKeyDown={handleKeyPress}
                          data-testid={`input-participant-position-${index}`}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
                {participants.length < 3 && (
                  <Button variant="outline" onClick={addParticipant} className="w-full" data-testid="button-add-participant">
                    Добавить участника
                  </Button>
                )}
                <div className="space-y-2">
                  <Label htmlFor="address">Адрес производства/офиса</Label>
                  <Input 
                    id="address" 
                    placeholder="Москва, ул. Примерная, д. 1"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    onKeyDown={handleKeyPress}
                    data-testid="input-address" 
                  />
                </div>
              </>
            )}

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1 || updateOnboardingMutation.isPending}
                data-testid="button-back"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
              {currentStep < totalSteps ? (
                <Button 
                  onClick={handleNext}
                  disabled={updateOnboardingMutation.isPending}
                  data-testid="button-next"
                >
                  {updateOnboardingMutation.isPending ? "Сохранение..." : "Далее"}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  onClick={handleComplete}
                  disabled={updateOnboardingMutation.isPending || addParticipantMutation.isPending}
                  data-testid="button-complete"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  {updateOnboardingMutation.isPending || addParticipantMutation.isPending ? "Отправка..." : "Отправить на проверку"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
