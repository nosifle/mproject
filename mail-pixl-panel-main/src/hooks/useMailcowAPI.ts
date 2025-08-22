// src/hooks/useMailcowAPI.ts
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

// Типы для аккаунтов
export interface MailcowAccount {
  email: string;
  domain: string;
  active: boolean;
}

// Типы для писем
export interface MailcowEmail {
  uid: string;
  subject: string;
  from: { name?: string; email?: string } | string;
  date: string;
  seen?: boolean;
}

// Типы для вложений
export interface EmailAttachment {
  part: string;
  name: string;
  mime: string;
  cid: string | null;
  url: string;
}

// Типы для содержимого письма
export interface EmailBody {
  success: boolean;
  html: string;
  attachments: EmailAttachment[];
}

// Типы для API ответов
export interface ApiResponse<T = any> {
  success: boolean;
  error?: string;
  data?: T;
}

export interface ApiError {
  success: false;
  error: string;
  code?: number;
}

export interface ApiSuccess<T = any> {
  success: true;
  data?: T;
}

// Типы для операций
export interface LoadingStates {
  createAccount: boolean;
  loginToAccount: boolean;
  getEmails: boolean;
  getEmailBody: boolean;
  deleteAccount: boolean;
  changePassword: boolean;
  downloadAttachment: boolean;
}

// Конфигурация retry
interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryableStatusCodes: number[];
}

type ApiOk<T=any> = { success?: boolean } & T;

export const useMailcowAPI = () => {
  const { toast } = useToast();
  
  // Отдельные состояния загрузки для каждой операции
  const [loadingStates, setLoadingStates] = useState<LoadingStates>({
    createAccount: false,
    loginToAccount: false,
    getEmails: false,
    getEmailBody: false,
    deleteAccount: false,
    changePassword: false,
    downloadAttachment: false,
  });

  // Конфигурация retry
  const retryConfig: RetryConfig = {
    maxRetries: 3,
    retryDelay: 1000,
    retryableStatusCodes: [500, 502, 503, 504, 408],
  };

  // Утилита для установки состояния загрузки
  const setOperationLoading = (operation: keyof LoadingStates, isLoading: boolean) => {
    setLoadingStates(prev => ({ ...prev, [operation]: isLoading }));
  };

  // Утилита для retry запросов
  const fetchWithRetry = async (
    url: string,
    options?: RequestInit,
    retries = retryConfig.maxRetries
  ): Promise<Response> => {
    try {
      const response = await fetch(url, options);
      
      if (!response.ok && retries > 0 && retryConfig.retryableStatusCodes.includes(response.status)) {
        await new Promise(resolve => setTimeout(resolve, retryConfig.retryDelay));
        return fetchWithRetry(url, options, retries - 1);
      }
      
      return response;
    } catch (error) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, retryConfig.retryDelay));
        return fetchWithRetry(url, options, retries - 1);
      }
      throw error;
    }
  };

  // Создание аккаунта с улучшенной обработкой ошибок
  const createAccount = async (email: string, password: string, domain: string): Promise<ApiResponse> => {
    setOperationLoading('createAccount', true);
    try {
      const local_part = email.includes("@") ? email.split("@")[0] : email;
      
      const res = await fetchWithRetry("/create_mailbox.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ local_part, domain, password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        const errorMsg = data?.error || `HTTP ${res.status}: Ошибка Mailcow API`;
        throw new Error(errorMsg);
      }

      toast({
        title: "✅ Аккаунт создан",
        description: `Почтовый ящик ${local_part}@${domain} успешно создан`
      });
      
      return { success: true, data: { email: `${local_part}@${domain}` } };
    } catch (e: any) {
      const errorMsg = e.message || "Неизвестная ошибка при создании аккаунта";
      toast({
        title: "❌ Ошибка создания",
        description: errorMsg,
        variant: "destructive"
      });
      return { success: false, error: errorMsg };
    } finally {
      setOperationLoading('createAccount', false);
    }
  };

  // Авторизация через IMAP
  const loginToAccount = async (email: string, password: string): Promise<ApiResponse> => {
    setOperationLoading('loginToAccount', true);
    try {
      const u = new URLSearchParams({ email, password, folder: "INBOX" });
      const res = await fetchWithRetry(`/email_list.php?${u.toString()}`, { method: "GET" });
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Ошибка авторизации IMAP");
      }
      
      toast({
        title: "✅ Вход выполнен",
        description: `Успешная авторизация для ${email}`
      });
      
      return { success: true, data: { email } };
    } catch (e: any) {
      const errorMsg = e.message || "Неизвестная ошибка входа";
      toast({
        title: "❌ Ошибка входа",
        description: errorMsg,
        variant: "destructive"
      });
      return { success: false, error: errorMsg };
    } finally {
      setOperationLoading('loginToAccount', false);
    }
  };

  // Получение списка писем с улучшенной обработкой ошибок
  const getEmails = async (email: string, password: string, folder = "INBOX"): Promise<MailcowEmail[]> => {
    setOperationLoading('getEmails', true);
    try {
      const u = new URLSearchParams({ email, password, folder });
      const res = await fetchWithRetry(`/email_list.php?${u.toString()}`);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || `HTTP ${res.status}: Ошибка получения писем`);
      }
      
      const data = await res.json();
      return (data || []).map((m: any) => ({
        uid: String(m.uid),
        subject: m.subject || "(без темы)",
        from: m.from || "",
        date: m.date || "",
        seen: !!m.seen,
      }));
    } catch (e: any) {
      toast({
        title: "❌ Ошибка загрузки писем",
        description: e.message || "Не удалось загрузить письма",
        variant: "destructive"
      });
      return [];
    } finally {
      setOperationLoading('getEmails', false);
    }
  };

  // Получение содержимого письма
  const getEmailBody = async (email: string, password: string, uid: string, folder = "INBOX"): Promise<EmailBody | null> => {
    setOperationLoading('getEmailBody', true);
    try {
      const u = new URLSearchParams({ email, password, uid, folder });
      const res = await fetchWithRetry(`/email_body.php?${u.toString()}`);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || `HTTP ${res.status}: Ошибка получения письма`);
      }
      
      const data = await res.json();
      return data as EmailBody;
    } catch (e: any) {
      toast({
        title: "❌ Ошибка загрузки письма",
        description: e.message || "Не удалось загрузить содержимое письма",
        variant: "destructive"
      });
      return null;
    } finally {
      setOperationLoading('getEmailBody', false);
    }
  };

  // Скачивание вложения
  const downloadAttachment = async (email: string, password: string, uid: string, part: string, folder = "INBOX"): Promise<string | null> => {
    setOperationLoading('downloadAttachment', true);
    try {
      const u = new URLSearchParams({ email, password, uid, part, folder });
      const url = `/download.php?${u.toString()}`;
      
      // Проверяем доступность файла
      const res = await fetchWithRetry(url, { method: 'HEAD' });
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Файл не найден`);
      }
      
      return url; // Возвращаем URL для скачивания
    } catch (e: any) {
      toast({
        title: "❌ Ошибка скачивания",
        description: e.message || "Не удалось скачать вложение",
        variant: "destructive"
      });
      return null;
    } finally {
      setOperationLoading('downloadAttachment', false);
    }
  };

  // Удаление аккаунта
  const deleteAccount = async (email: string): Promise<ApiResponse> => {
    setOperationLoading('deleteAccount', true);
    try {
      const res = await fetchWithRetry("/delete_account.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        const errorMsg = data?.error || `HTTP ${res.status}: Ошибка Mailcow API`;
        throw new Error(errorMsg);
      }
      
      toast({
        title: "✅ Аккаунт удален",
        description: `Почтовый ящик ${email} успешно удален`
      });
      
      return { success: true, data: { email } };
    } catch (e: any) {
      const errorMsg = e.message || "Неизвестная ошибка при удалении аккаунта";
      toast({
        title: "❌ Ошибка удаления",
        description: errorMsg,
        variant: "destructive"
      });
      return { success: false, error: errorMsg };
    } finally {
      setOperationLoading('deleteAccount', false);
    }
  };

  // Смена пароля
  const changePassword = async (email: string, newPassword: string): Promise<ApiResponse> => {
    setOperationLoading('changePassword', true);
    try {
      const res = await fetchWithRetry("/change_pass.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: newPassword }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        const errorMsg = data?.error || `HTTP ${res.status}: Ошибка Mailcow API`;
        throw new Error(errorMsg);
      }
      
      toast({
        title: "✅ Пароль изменен",
        description: `Пароль для ${email} успешно обновлен`
      });
      
      return { success: true, data: { email } };
    } catch (e: any) {
      const errorMsg = e.message || "Неизвестная ошибка при смене пароля";
      toast({
        title: "❌ Ошибка изменения пароля",
        description: errorMsg,
        variant: "destructive"
      });
      return { success: false, error: errorMsg };
    } finally {
      setOperationLoading('changePassword', false);
    }
  };

  return {
    // Основные функции
    createAccount,
    loginToAccount,
    getEmails,
    getEmailBody,
    downloadAttachment,
    deleteAccount,
    changePassword,
    
    // Состояния загрузки
    loading: loadingStates,
    
    // Утилитарные функции
    fetchWithRetry,
  };
};
