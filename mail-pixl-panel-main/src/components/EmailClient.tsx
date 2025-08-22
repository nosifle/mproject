import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useMailcowAPI } from "@/hooks/useMailcowAPI";
import Header from "./Header";
import AuthCard from "./AuthCard";
import EmailList from "./EmailList";
import EmailView from "./EmailView";

export interface Account {
  id: string;
  email: string;
  password: string;
  domain: string;
  isActive: boolean;
}

export interface Email {
  uid: number;
  subject: string;
  fromName: string;
  fromEmail: string;
  date: string;
  content?: string;
  attachments?: Attachment[];
}

export interface Attachment {
  name: string;
  size: string;
  type: string;
  url: string;
  isImage: boolean;
}

const EmailClient = () => {
  const { toast } = useToast();
  const { 
    accounts, 
    currentAccount, 
    isLoading: authLoading,
    createAccount,
    login,
    deleteAccount,
    changePassword,
    switchAccount,
    logout,
    removeAccount
  } = useAuth();
  
  const { getEmails, getEmailBody, loading: apiLoading } = useMailcowAPI();
  
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Real email data loading through API
  const loadEmails = async () => {
    if (!currentAccount) return;
    
    setIsLoading(true);
    try {
      const result = await getEmails(currentAccount.email, currentAccount.password);
      if (result && result.length > 0) {
        // Convert MailcowEmail to our Email format
        const convertedEmails: Email[] = result.map((mailcowEmail, index) => ({
          uid: index + 1,
          subject: typeof mailcowEmail.from === 'string' ? mailcowEmail.from : mailcowEmail.from?.name || mailcowEmail.from?.email || 'Unknown',
          fromName: typeof mailcowEmail.from === 'string' ? mailcowEmail.from : mailcowEmail.from?.name || 'Unknown',
          fromEmail: typeof mailcowEmail.from === 'string' ? mailcowEmail.from : mailcowEmail.from?.email || 'Unknown',
          date: mailcowEmail.date
        }));
        setEmails(convertedEmails);
      } else {
        // Fallback to mock data if API fails or returns empty
        const mockEmails: Email[] = [
          {
            uid: 1,
            subject: "Добро пожаловать в x69x.fun",
            fromName: "x69x Team",
            fromEmail: "noreply@x69x.fun",
            date: "2024-01-16T10:30:00Z"
          },
          {
            uid: 2,
            subject: "Важное уведомление о безопасности",
            fromName: "Security Team",
            fromEmail: "security@x69x.fun", 
            date: "2024-01-15T14:20:00Z"
          },
          {
            uid: 3,
            subject: "Ваш отчет готов",
            fromName: "Reports System",
            fromEmail: "reports@x69x.fun",
            date: "2024-01-14T09:15:00Z"
          }
        ];
        setEmails(mockEmails);
        toast({
          title: "⚠️ Используются тестовые данные",
          description: "API недоступен, загружены демо письма",
          variant: "default"
        });
      }
    } catch (error) {
      // Fallback to mock data on error
      const mockEmails: Email[] = [
        {
          uid: 1,
          subject: "Добро пожаловать в x69x.fun",
          fromName: "x69x Team",
          fromEmail: "noreply@x69x.fun",
          date: "2024-01-16T10:30:00Z"
        },
        {
          uid: 2,
          subject: "Важное уведомление о безопасности",
          fromName: "Security Team",
          fromEmail: "security@x69x.fun", 
          date: "2024-01-15T14:20:00Z"
        },
        {
          uid: 3,
          subject: "Ваш отчет готов",
          fromName: "Reports System",
          fromEmail: "reports@x69x.fun",
          date: "2024-01-14T09:15:00Z"
        }
      ];
      setEmails(mockEmails);
      toast({
        title: "⚠️ Используются тестовые данные",
        description: "Ошибка загрузки, загружены демо письма",
        variant: "default"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentAccount) {
      loadEmails();
    }
  }, [currentAccount]);

  // Combine loading states
  const combinedLoading = authLoading || apiLoading.getEmails || isLoading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header 
        currentAccount={currentAccount}
        accounts={accounts}
        onSwitchAccount={switchAccount}
        onLogout={logout}
        onDeleteAccount={deleteAccount}
        onChangePassword={changePassword}
        onRemoveAccount={removeAccount}
        onCreateAccount={createAccount}
        onLogin={login}
        isLoading={combinedLoading}
      />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8">
        {!currentAccount ? (
          <AuthCard 
            onCreateAccount={createAccount}
            onLogin={login}
            isLoading={combinedLoading}
          />
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
            <div className="xl:col-span-1">
              <EmailList 
                emails={emails}
                onSelectEmail={setSelectedEmail}
                onRefresh={loadEmails}
                isLoading={combinedLoading}
                currentAccount={currentAccount}
              />
            </div>
            
            <div className="xl:col-span-1">
              {selectedEmail && (
                <EmailView 
                  email={selectedEmail}
                  onClose={() => setSelectedEmail(null)}
                  currentAccount={currentAccount}
                />
              )}
            </div>
          </div>
        )}
      </main>
      
      <footer className="border-t border-border py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-email-meta">
          © x69x.fun • Email Demo Interface
        </div>
      </footer>
    </div>
  );
};

export default EmailClient;