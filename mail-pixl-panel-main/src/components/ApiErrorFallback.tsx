import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';

interface ApiErrorFallbackProps {
  error: Error;
  retry: () => void;
  isLoading?: boolean;
  title?: string;
  description?: string;
  showRetry?: boolean;
  showOffline?: boolean;
}

const ApiErrorFallback = ({
  error,
  retry,
  isLoading = false,
  title = "Ошибка загрузки данных",
  description = "Не удалось загрузить данные. Проверьте подключение к интернету и попробуйте снова.",
  showRetry = true,
  showOffline = true
}: ApiErrorFallbackProps) => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Listen for online/offline events
  useState(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  });

  const getErrorIcon = () => {
    if (isOffline) return <WifiOff className="w-8 h-8 text-muted-foreground" />;
    return <AlertCircle className="w-8 h-8 text-destructive" />;
  };

  const getErrorTitle = () => {
    if (isOffline) return "Нет подключения к интернету";
    return title;
  };

  const getErrorDescription = () => {
    if (isOffline) {
      return "Проверьте подключение к интернету и попробуйте снова.";
    }
    return description;
  };

  const getErrorVariant = () => {
    if (isOffline) return "default";
    return "destructive";
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          {getErrorIcon()}
        </div>
        <CardTitle className="text-lg">{getErrorTitle()}</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground text-center">
          {getErrorDescription()}
        </p>
        
        {showOffline && isOffline && (
          <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
            <Wifi className="w-3 h-3" />
            <span>Ожидание подключения...</span>
          </div>
        )}
        
        {process.env.NODE_ENV === 'development' && (
          <details className="text-xs bg-muted p-3 rounded-md">
            <summary className="cursor-pointer font-medium mb-2">
              Детали ошибки (только для разработчиков)
            </summary>
            <div className="space-y-2">
              <div>
                <strong>Сообщение:</strong>
                <p className="text-red-600 break-words text-xs">{error.message}</p>
              </div>
              {error.stack && (
                <div>
                  <strong>Стек:</strong>
                  <pre className="text-xs bg-background p-2 rounded overflow-auto max-h-32">
                    {error.stack}
                  </pre>
                </div>
              )}
            </div>
          </details>
        )}
        
        {showRetry && (
          <Button 
            onClick={retry} 
            className="w-full gap-2"
            disabled={isLoading || isOffline}
            variant={getErrorVariant()}
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {isLoading ? "Повторяем..." : "Попробовать снова"}
          </Button>
        )}
        
        {isOffline && (
          <div className="text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
              className="gap-2"
            >
              <Wifi className="w-4 h-4" />
              Обновить страницу
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ApiErrorFallback;
