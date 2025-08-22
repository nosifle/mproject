import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  const domain = "x69x.fun";

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regPassword) return;
    // Переходим на страницу почтового клиента
    navigate("/mail");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    // Переходим на страницу почтового клиента
    navigate("/mail");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-brand-accent rounded-full"></div>
            <h1 className="text-lg sm:text-xl font-semibold">
              Почта <span className="text-brand-accent font-bold">x69x.fun</span>
            </h1>
            <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
              демо
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8">
        <div className="w-full max-w-4xl mx-auto">
          {/* Welcome Message */}
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-primary mb-4">
              Добро пожаловать
            </h1>
            <p className="text-xl text-muted-foreground">
              Создайте новый аккаунт или войдите в существующий
            </p>
          </div>

          {/* Auth Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 h-10 w-[707px] mx-auto">
                <TabsTrigger value="login" className="h-full text-sm font-medium">Вход</TabsTrigger>
                <TabsTrigger value="register" className="h-full text-sm font-medium">Регистрация</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <Card className="h-[480px] flex flex-col">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">Войти в аккаунт</CardTitle>
                  </CardHeader>
                  <CardContent className="h-full flex flex-col">
                    <form onSubmit={handleLogin} className="space-y-6 flex flex-col h-full">
                      <div className="space-y-2">
                        <Label htmlFor="login-email" className="text-sm">Email</Label>
                        <Input
                          id="login-email"
                          type="email"
                          placeholder={`user@${domain}`}
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="login-password" className="text-sm">Пароль</Label>
                        <div className="relative">
                          <Input
                            id="login-password"
                            type={showLoginPassword ? "text" : "password"}
                            placeholder="Ваш пароль"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className="h-11 pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowLoginPassword(!showLoginPassword)}
                          >
                            {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>

                      <div className="mt-auto pt-6">
                        <Button 
                          type="submit" 
                          className="w-full h-11"
                          disabled={!loginEmail || !loginPassword}
                        >
                          Войти
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <Card className="h-[480px] flex flex-col">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">Создать новый ящик</CardTitle>
                  </CardHeader>
                  <CardContent className="h-full flex flex-col">
                    <form onSubmit={handleRegister} className="space-y-6 flex flex-col h-full">
                      <div className="space-y-2">
                        <Label htmlFor="reg-email" className="text-sm">Имя пользователя</Label>
                        <div className="flex">
                          <Input
                            id="reg-email"
                            placeholder="username"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            className="rounded-r-none flex-1 h-11"
                          />
                          <div className="flex items-center px-4 bg-muted border border-l-0 rounded-r-md text-sm text-muted-foreground whitespace-nowrap">
                            @{domain}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reg-password" className="text-sm">Пароль</Label>
                        <div className="relative">
                          <Input
                            id="reg-password"
                            type={showRegPassword ? "text" : "password"}
                            placeholder="Минимум 8 символов"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            className="h-11 pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowRegPassword(!showRegPassword)}
                          >
                            {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>

                      <div className="mt-auto pt-6">
                        <Button 
                          type="submit" 
                          className="w-full h-11"
                          disabled={!regEmail || !regPassword}
                        >
                          Создать ящик
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-email-meta">
          © x69x.fun • Email Demo Interface
        </div>
      </footer>
    </div>
  );
};

export default Home;
