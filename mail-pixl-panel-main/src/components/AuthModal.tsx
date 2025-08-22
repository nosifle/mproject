import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Loader2, X } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateAccount: (email: string, password: string, domain: string) => void;
  onLogin: (email: string, password: string) => void;
  isLoading: boolean;
}

const AuthModal = ({ isOpen, onClose, onCreateAccount, onLogin, isLoading }: AuthModalProps) => {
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Заголовок с кнопкой закрытия */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Вход / Регистрация</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Содержимое */}
        <div className="p-6">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 h-10">
              <TabsTrigger value="login" className="h-full text-sm font-medium">Вход</TabsTrigger>
              <TabsTrigger value="register" className="h-full text-sm font-medium">Регистрация</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4">
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Войти в аккаунт</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="modal-login-email" className="text-sm">Email</Label>
                      <Input
                        id="modal-login-email"
                        type="email"
                        placeholder={`user@${domain}`}
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        disabled={isLoading}
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="modal-login-password" className="text-sm">Пароль</Label>
                      <div className="relative">
                        <Input
                          id="modal-login-password"
                          type={showLoginPassword ? "text" : "password"}
                          placeholder="Ваш пароль"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          disabled={isLoading}
                          className="h-10"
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

                    <Button 
                      type="submit" 
                      className="w-full h-10"
                      disabled={isLoading || !loginEmail || !loginPassword}
                    >
                      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Войти
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="register" className="space-y-4">
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Создать новый ящик</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="modal-reg-email" className="text-sm">Имя пользователя</Label>
                      <div className="flex">
                        <Input
                          id="modal-reg-email"
                          placeholder="username"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          className="rounded-r-none flex-1 h-10"
                          disabled={isLoading}
                        />
                        <div className="flex items-center px-4 bg-muted border border-l-0 rounded-r-md text-sm text-muted-foreground whitespace-nowrap">
                          @{domain}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="modal-reg-password" className="text-sm">Пароль</Label>
                      <div className="relative">
                        <Input
                          id="modal-reg-password"
                          type={showRegPassword ? "text" : "password"}
                          placeholder="Минимум 8 символов"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          disabled={isLoading}
                          className="h-10"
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

                    <Button 
                      type="submit" 
                      className="w-full h-10" 
                      disabled={isLoading || !regEmail || !regPassword}
                    >
                      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Создать ящик
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
