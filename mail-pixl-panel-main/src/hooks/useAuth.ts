import { useState, useCallback, useEffect } from 'react';
import { useToast } from './use-toast';
import { useMailcowAPI } from './useMailcowAPI';
import { Account } from '@/components/EmailClient';

export interface AuthState {
  accounts: Account[];
  currentAccount: Account | null;
}

export interface AuthToken {
  token: string;
  expiresAt: number;
  email: string;
}

export const useAuth = () => {
  const { toast } = useToast();
  const { createAccount, loginToAccount, deleteAccount, changePassword } = useMailcowAPI();
  const [authState, setAuthState] = useState<AuthState>({
    accounts: [],
    currentAccount: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [authToken, setAuthToken] = useState<AuthToken | null>(null);

  // Load accounts from localStorage on mount
  useEffect(() => {
    const savedAccounts = localStorage.getItem('email-accounts');
    if (savedAccounts) {
      try {
        const parsedAccounts = JSON.parse(savedAccounts);
        const activeAccount = parsedAccounts.find((acc: Account) => acc.isActive);
        setAuthState({
          accounts: parsedAccounts,
          currentAccount: activeAccount || null
        });
      } catch (error) {
        console.error('Error parsing saved accounts:', error);
        localStorage.removeItem('email-accounts');
      }
    }

    // Load auth token
    const savedToken = localStorage.getItem('auth-token');
    if (savedToken) {
      try {
        const parsedToken = JSON.parse(savedToken) as AuthToken;
        if (parsedToken.expiresAt > Date.now()) {
          setAuthToken(parsedToken);
        } else {
          // Token expired, remove it
          localStorage.removeItem('auth-token');
          handleLogout();
        }
      } catch (error) {
        console.error('Error parsing saved token:', error);
        localStorage.removeItem('auth-token');
      }
    }
  }, []);

  // Save accounts to localStorage whenever they change
  useEffect(() => {
    if (authState.accounts.length > 0) {
      localStorage.setItem('email-accounts', JSON.stringify(authState.accounts));
    } else {
      localStorage.removeItem('email-accounts');
    }
  }, [authState.accounts]);

  // Save auth token to localStorage whenever it changes
  useEffect(() => {
    if (authToken) {
      localStorage.setItem('auth-token', JSON.stringify(authToken));
    } else {
      localStorage.removeItem('auth-token');
    }
  }, [authToken]);

  // Check token expiration every minute
  useEffect(() => {
    if (!authToken) return;

    const interval = setInterval(() => {
      if (authToken.expiresAt <= Date.now()) {
        toast({
          title: "⚠️ Сессия истекла",
          description: "Автоматический выход из системы",
          variant: "default"
        });
        // Clear token and state directly instead of calling handleLogout
        setAuthToken(null);
        setAuthState({
          accounts: [],
          currentAccount: null
        });
        localStorage.removeItem('auth-token');
        localStorage.removeItem('email-accounts');
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [authToken, toast]);

  // Generate JWT-like token (in production, this should come from server)
  const generateToken = (email: string): AuthToken => {
    const expiresAt = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
    const token = btoa(`${email}:${expiresAt}:${Math.random()}`); // Simple base64 encoding
    
    return {
      token,
      expiresAt,
      email
    };
  };

  // Validate token
  const isTokenValid = (token: AuthToken): boolean => {
    return token.expiresAt > Date.now();
  };

  const handleCreateAccount = useCallback(async (email: string, password: string, domain: string) => {
    setIsLoading(true);
    try {
      const result = await createAccount(email, password, domain);
      
      if (result.success) {
        const newAccount: Account = {
          id: `${email}_${Date.now()}`,
          email: `${email}@${domain}`,
          domain: domain,
          password: password,
          isActive: true
        };

        // Generate token for new account
        const token = generateToken(newAccount.email);
        setAuthToken(token);

        setAuthState(prev => ({
          accounts: [...prev.accounts, newAccount],
          currentAccount: newAccount
        }));

        toast({
          title: "✅ Аккаунт создан",
          description: `Почтовый ящик ${newAccount.email} успешно создан`
        });

        return true;
      } else {
        toast({
          title: "❌ Ошибка создания",
          description: result.error || "Не удалось создать аккаунт",
          variant: "destructive"
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "❌ Критическая ошибка",
        description: "Произошла неизвестная ошибка при создании аккаунта",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [createAccount, toast]);

  const handleLogin = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // First, try to authenticate through Mailcow API
      const result = await loginToAccount(email, password);
      
      if (result.success) {
        // Generate token for authenticated user
        const token = generateToken(email);
        setAuthToken(token);

        const loginAccount: Account = {
          id: `${email}_${Date.now()}`,
          email: email,
          domain: email.split('@')[1],
          password: password,
          isActive: true
        };

        setAuthState(prev => {
          // Проверяем, не существует ли уже такой аккаунт
          const existingAccountIndex = prev.accounts.findIndex(acc => acc.email === loginAccount.email);
          
          if (existingAccountIndex !== -1) {
            // Обновляем существующий аккаунт
            const updatedAccounts = [...prev.accounts];
            updatedAccounts[existingAccountIndex] = {
              ...updatedAccounts[existingAccountIndex],
              isActive: true,
              password: password // Обновляем пароль
            };

            return {
              accounts: updatedAccounts,
              currentAccount: updatedAccounts[existingAccountIndex]
            };
          } else {
            // Добавляем новый аккаунт
            return {
              accounts: [...prev.accounts, loginAccount],
              currentAccount: loginAccount
            };
          }
        });

        toast({
          title: "✅ Вход выполнен",
          description: `Успешная авторизация для ${email}`
        });

        return true;
      } else {
        toast({
          title: "❌ Ошибка входа",
          description: result.error || "Не удалось войти в аккаунт",
          variant: "destructive"
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "❌ Критическая ошибка",
        description: "Произошла неизвестная ошибка при входе",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loginToAccount, toast]);

  const handleDeleteAccount = useCallback(async (accountId: string) => {
    const account = authState.accounts.find(acc => acc.id === accountId);
    if (!account) return false;

    setIsLoading(true);
    try {
      const result = await deleteAccount(account.email);
      
      if (result.success) {
        setAuthState(prev => {
          const updatedAccounts = prev.accounts.filter(acc => acc.id !== accountId);
          return {
            accounts: updatedAccounts,
            currentAccount: updatedAccounts.length > 0 ? updatedAccounts[0] : null
          };
        });

        // Clear token if deleting current account
        if (authToken?.email === account.email) {
          setAuthToken(null);
        }

        toast({
          title: "✅ Аккаунт удален",
          description: `Почтовый ящик ${account.email} успешно удален`
        });

        return true;
      } else {
        toast({
          title: "❌ Ошибка удаления",
          description: result.error || "Не удалось удалить аккаунт",
          variant: "destructive"
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "❌ Критическая ошибка",
        description: "Произошла неизвестная ошибка при удалении аккаунта",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [deleteAccount, authState.accounts, authToken, toast]);

  const handleChangePassword = useCallback(async (accountId: string, newPassword: string) => {
    const account = authState.accounts.find(acc => acc.id === accountId);
    if (!account) return false;

    setIsLoading(true);
    try {
      const result = await changePassword(account.email, newPassword);
      
      if (result.success) {
        setAuthState(prev => ({
          ...prev,
          accounts: prev.accounts.map(acc => 
            acc.id === accountId ? { ...acc, password: newPassword } : acc
          ),
          currentAccount: prev.currentAccount?.id === accountId 
            ? { ...prev.currentAccount, password: newPassword }
            : prev.currentAccount
        }));

        toast({
          title: "✅ Пароль изменен",
          description: `Пароль для ${account.email} успешно обновлен`
        });

        return true;
      } else {
        toast({
          title: "❌ Ошибка смены пароля",
          description: result.error || "Не удалось изменить пароль",
          variant: "destructive"
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "❌ Критическая ошибка",
        description: "Произошла неизвестная ошибка при смене пароля",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [changePassword, authState.accounts, toast]);

  const handleSwitchAccount = useCallback((accountId: string) => {
    const account = authState.accounts.find(acc => acc.id === accountId);
    if (!account) return;

    setAuthState(prev => ({
      ...prev,
      accounts: prev.accounts.map(acc => ({
        ...acc,
        isActive: acc.id === accountId
      })),
      currentAccount: account
    }));

    // Generate new token for switched account
    const token = generateToken(account.email);
    setAuthToken(token);
  }, [authState.accounts]);

  const handleLogout = useCallback(() => {
    setAuthState({
      accounts: [],
      currentAccount: null
    });
    setAuthToken(null);
    toast({
      title: "✅ Выход",
      description: "Вы вышли из всех аккаунтов"
    });
  }, [toast]);

  const handleRemoveAccount = useCallback((accountId: string) => {
    setAuthState(prev => {
      const updatedAccounts = prev.accounts.filter(acc => acc.id !== accountId);
      return {
        accounts: updatedAccounts,
        currentAccount: updatedAccounts.length > 0 ? updatedAccounts[0] : null
      };
    });
  }, []);

  return {
    ...authState,
    isLoading,
    authToken,
    isTokenValid: authToken ? isTokenValid(authToken) : false,
    createAccount: handleCreateAccount,
    login: handleLogin,
    deleteAccount: handleDeleteAccount,
    changePassword: handleChangePassword,
    switchAccount: handleSwitchAccount,
    logout: handleLogout,
    removeAccount: handleRemoveAccount
  };
};