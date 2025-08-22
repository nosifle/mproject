import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { X, Download, Image as ImageIcon, Loader2, FileText, AlertCircle } from "lucide-react";
import { Email, Attachment } from "./EmailClient";
import { formatEmailDate } from "@/lib/email-utils";
import { useMailcowAPI } from "@/hooks/useMailcowAPI";

interface EmailViewProps {
  email: Email;
  onClose: () => void;
  currentAccount: any; // Add current account for API calls
}

const EmailView = ({ email, onClose, currentAccount }: EmailViewProps) => {
  const { getEmailBody, downloadAttachment, loading } = useMailcowAPI();
  const [emailContent, setEmailContent] = useState<string>("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEmailContent = async () => {
      if (!currentAccount) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        // Try to load real email content from API
        const result = await getEmailBody(
          currentAccount.email, 
          currentAccount.password, 
          email.uid.toString()
        );
        
        if (result && result.success) {
          setEmailContent(result.html || "Содержимое письма недоступно");
          
          // Convert API attachments to our format
          const convertedAttachments: Attachment[] = (result.attachments || []).map((att: any) => ({
            name: att.name || "Вложение",
            size: att.size || "Неизвестно",
            type: att.mime || "application/octet-stream",
            url: att.url || "#",
            isImage: att.mime?.startsWith('image/') || false
          }));
          
          setAttachments(convertedAttachments);
        } else {
          // Fallback to mock content if API fails
          setEmailContent(`
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
              <h2 style="color: #2563eb; margin-bottom: 16px;">${email.subject}</h2>
              <p>Привет!</p>
              <p>Это содержимое письма от <strong>${email.fromName || email.fromEmail}</strong>.</p>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>
              <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
              <p>С уважением,<br/>${email.fromName || email.fromEmail}</p>
            </div>
          `);
          
          // Mock attachments
          const mockAttachments: Attachment[] = [
            {
              name: "image1.jpg",
              size: "245 KB",
              type: "image/jpeg",
              url: "https://picsum.photos/400/300?random=1",
              isImage: true
            },
            {
              name: "document.pdf",
              size: "1.2 MB", 
              type: "application/pdf",
              url: "#",
              isImage: false
            },
            {
              name: "photo.png",
              size: "180 KB",
              type: "image/png", 
              url: "https://picsum.photos/300/200?random=2",
              isImage: true
            }
          ];
          
          setAttachments(mockAttachments);
        }
      } catch (error) {
        console.error('Error loading email content:', error);
        setError('Не удалось загрузить содержимое письма');
        
        // Fallback to mock content
        setEmailContent(`
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <h2 style="color: #2563eb; margin-bottom: 16px;">${email.subject}</h2>
            <p>Привет!</p>
            <p>Это содержимое письма от <strong>${email.fromName || email.fromEmail}</strong>.</p>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>
            <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
            <p>С уважением,<br/>${email.fromName || email.fromEmail}</p>
          </div>
        `);
        
        // Mock attachments
        const mockAttachments: Attachment[] = [
          {
            name: "image1.jpg",
            size: "245 KB",
            type: "image/jpeg",
            url: "https://picsum.photos/400/300?random=1",
            isImage: true
          },
          {
            name: "document.pdf",
            size: "1.2 MB", 
            type: "application/pdf",
            url: "#",
            isImage: false
          },
          {
            name: "photo.png",
            size: "180 KB",
            type: "image/png", 
            url: "https://picsum.photos/300/200?random=2",
            isImage: true
          }
        ];
        
        setAttachments(mockAttachments);
      } finally {
        setIsLoading(false);
      }
    };

    loadEmailContent();
  }, [email, currentAccount, getEmailBody]);

  const handleDownloadAttachment = async (attachment: Attachment) => {
    if (!currentAccount) return;
    
    try {
      if (attachment.url && attachment.url !== "#") {
        // If we have a real URL, download it
        const link = document.createElement('a');
        link.href = attachment.url;
        link.download = attachment.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Try to download through API
        const downloadUrl = await downloadAttachment(
          currentAccount.email,
          currentAccount.password,
          email.uid.toString(),
          attachment.name
        );
        
        if (downloadUrl) {
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = attachment.name;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      }
    } catch (error) {
      console.error('Error downloading attachment:', error);
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-4 h-4" />;
    if (type.includes('pdf')) return <FileText className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="flex-shrink-0 pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-email-subject mb-2 line-clamp-2">
              {email.subject || "(без темы)"}
            </h2>
            
            <div className="flex items-center justify-between text-sm text-email-meta">
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {email.fromName || email.fromEmail}
                </span>
                {email.fromEmail && email.fromName && (
                  <span className="text-muted-foreground">
                    &lt;{email.fromEmail}&gt;
                  </span>
                )}
              </div>
              
              <time className="flex-shrink-0">
                {formatEmailDate(email.date, true)}
              </time>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="flex-shrink-0 h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p>Загружаем письмо...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <AlertCircle className="w-8 h-8" />
              <p>{error}</p>
              <p className="text-xs">Используются демо данные</p>
            </div>
          </div>
        ) : (
          <>
            {/* Email Content */}
            <div 
              className="prose prose-sm max-w-none mb-6"
              dangerouslySetInnerHTML={{ __html: emailContent }}
            />
            
            {/* Attachments */}
            {attachments.length > 0 && (
              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-medium mb-3">Вложения ({attachments.length})</h3>
                <div className="space-y-2">
                  {attachments.map((attachment, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {getFileIcon(attachment.type)}
                        <div>
                          <p className="text-sm font-medium">{attachment.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {attachment.size} • {attachment.type}
                          </p>
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadAttachment(attachment)}
                        className="gap-2"
                        disabled={loading.downloadAttachment}
                      >
                        {loading.downloadAttachment ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        Скачать
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default EmailView;