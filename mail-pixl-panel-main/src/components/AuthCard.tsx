import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Loader2 } from "lucide-react";

interface AuthCardProps {
  onCreateAccount: (email: string, password: string, domain: string) => void;
  onLogin: (email: string, password: string) => void;
  isLoading: boolean;
}

const AuthCard = ({ onCreateAccount, onLogin, isLoading }: AuthCardProps) => {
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
    onCreateAccount(regEmail, regPassword, domain);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    onLogin(loginEmail, loginPassword);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Добро пожаловать</h1>
        <p className="text-muted-foreground">
          Создайте новый аккаунт или войдите в существующий
        </p>
      </div>

      <Tabs defaultValue="login" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TabsList className="grid w-full grid-cols-2 mb-6 md:col-span-2 h-10 w-[707px] mx-auto">
          <TabsTrigger value="login" className="h-full text-sm font-medium">Вход</TabsTrigger>
          <TabsTrigger value="register" className="h-full text-sm font-medium">Регистрация</TabsTrigger>
        </TabsList>

        <TabsContent value="login" className="md:col-start-1">
          <Card className="h-[480px] flex flex-col">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl">Войти в аккаунт</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <form onSubmit={handleLogin} className="space-y-8 h-full flex flex-col">
                <div className="space-y-4">
                  <Label htmlFor="login-email" className="text-base">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder={`user@${domain}`}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    disabled={isLoading}
                    className="h-12 text-base"
                  />
                </div>

                <div className="space-y-4">
                  <Label htmlFor="login-password" className="text-base">Пароль</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      placeholder="Ваш пароль"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      disabled={isLoading}
                      className="h-12 text-base"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                    >
                      {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>

                <div className="mt-auto pt-8">
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base font-medium"
                    disabled={isLoading || !loginEmail || !loginPassword}
                  >
                    {isLoading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                    Войти
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="register" className="md:col-start-2">
          <Card className="h-[480px] flex flex-col">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl">Создать новый ящик</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <form onSubmit={handleRegister} className="space-y-8 h-full flex flex-col">
                <div className="space-y-4">
                  <Label htmlFor="reg-email" className="text-base">Имя пользователя</Label>
                  <div className="flex">
                    <Input
                      id="reg-email"
                      placeholder="username"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="rounded-r-none flex-1 h-12 text-base"
                      disabled={isLoading}
                    />
                    <div className="flex items-center px-6 bg-muted border border-l-0 rounded-r-md text-base text-muted-foreground whitespace-nowrap">
                      @{domain}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label htmlFor="reg-password" className="text-base">Пароль</Label>
                  <div className="relative">
                    <Input
                      id="reg-password"
                      type={showRegPassword ? "text" : "password"}
                      placeholder="Минимум 8 символов"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      disabled={isLoading}
                      className="h-12 text-base"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                    >
                      {showRegPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>

                <div className="mt-auto pt-8">
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base font-medium" 
                    disabled={isLoading || !regEmail || !regPassword}
                  >
                    {isLoading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                    Создать ящик
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AuthCard;