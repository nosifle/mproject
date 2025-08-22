import { useState, useCallback } from 'react';
import { useToast } from './use-toast';
import { useMailcowAPI } from './useMailcowAPI';
import { Account } from '@/components/EmailClient';

export interface AuthState {
  accounts: Account[];
  currentAccount: Account | null;
}

export const useAuth = () => {
  const { toast } = useToast();
  const { createAccount, loginToAccount, deleteAccount, changePassword } = useMailcowAPI();
  const [authState, setAuthState] = useState<AuthState>({
    accounts: [],
    currentAccount: null
  });
  const [isLoading, setIsLoading] = useState(false);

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
      const result = await loginToAccount(email, password);
      
      if (result.success) {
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
              isActive: true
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
  }, [deleteAccount, authState.accounts, toast]);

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
          )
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
    setAuthState(prev => ({
      ...prev,
      accounts: prev.accounts.map(acc => ({
        ...acc,
        isActive: acc.id === accountId
      })),
      currentAccount: prev.accounts.find(acc => acc.id === accountId) || null
    }));
  }, []);

  const handleLogout = useCallback(() => {
    setAuthState({
      accounts: [],
      currentAccount: null
    });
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
    createAccount: handleCreateAccount,
    login: handleLogin,
    deleteAccount: handleDeleteAccount,
    changePassword: handleChangePassword,
    switchAccount: handleSwitchAccount,
    logout: handleLogout,
    removeAccount: handleRemoveAccount
  };
};