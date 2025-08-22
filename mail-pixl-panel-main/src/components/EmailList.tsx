import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Inbox, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Email, Account } from "./EmailClient";
import { formatEmailDate, getAvatarColor } from "@/lib/email-utils";

interface EmailListProps {
  emails: Email[];
  onSelectEmail: (email: Email) => void;
  onRefresh: () => void;
  isLoading: boolean;
  currentAccount: Account;
}

const ITEMS_PER_PAGE = 20;

const EmailList = ({ emails, onSelectEmail, onRefresh, isLoading, currentAccount }: EmailListProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredEmails, setFilteredEmails] = useState<Email[]>([]);

  // Filter emails based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredEmails(emails);
      setCurrentPage(1);
      return;
    }

    const filtered = emails.filter(email => 
      email.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.fromName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.fromEmail?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    setFilteredEmails(filtered);
    setCurrentPage(1);
  }, [emails, searchQuery]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredEmails.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentEmails = filteredEmails.slice(startIndex, endIndex);

  // Reset to first page when emails change
  useEffect(() => {
    setCurrentPage(1);
  }, [emails]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of email list
    const emailList = document.querySelector('.email-list-content');
    if (emailList) {
      emailList.scrollTop = 0;
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <Card className="h-[70vh] sm:h-[600px] flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="flex items-center gap-2">
              <Inbox className="w-5 h-5" />
              ВХОДЯЩИЕ
            </CardTitle>
            <Badge variant="secondary">INBOX</Badge>
            {filteredEmails.length > 0 && (
              <Badge variant="outline" className="ml-2">
                {filteredEmails.length} писем
              </Badge>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Обновить
          </Button>
        </div>
        
        <p className="text-sm text-muted-foreground">
          Аккаунт: {currentAccount.email}
        </p>

        {/* Search input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Поиск по письмам..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
            >
              ×
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto p-0 email-list-content">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p>Загружаем письма...</p>
            </div>
          </div>
        ) : currentEmails.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            {searchQuery ? "Письма не найдены" : "Нет писем"}
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {currentEmails.map((email) => (
              <button
                key={email.uid}
                onClick={() => onSelectEmail(email)}
                className="w-full p-3 rounded-lg text-left hover:bg-email-hover transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarFallback 
                      className="text-primary-foreground font-medium"
                      style={{ backgroundColor: getAvatarColor(email.fromEmail) }}
                    >
                      {(email.fromName || email.fromEmail)[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-medium text-email-subject truncate group-hover:text-brand-accent">
                        {email.subject || "(без темы)"}
                      </h3>
                      <time className="text-xs text-email-meta flex-shrink-0">
                        {formatEmailDate(email.date)}
                      </time>
                    </div>
                    
                    <p className="text-sm text-email-meta truncate">
                      {email.fromName || email.fromEmail}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="border-t border-border p-4 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Показано {startIndex + 1}-{Math.min(endIndex, filteredEmails.length)} из {filteredEmails.length}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
              Назад
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Вперед
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export default EmailList;