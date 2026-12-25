import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Loader2, Database, Upload } from 'lucide-react';
import { MongoProfileService } from '@/services/mongoProfileService';
import { DataMigrationService } from '@/services/dataMigration';

const MongoDBTestPage = () => {
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'success' | 'error'>('idle');
  const [migrationStatus, setMigrationStatus] = useState<'idle' | 'migrating' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [migrationMessage, setMigrationMessage] = useState('');

  const testConnection = async () => {
    setConnectionStatus('connecting');
    setErrorMessage('');

    try {
      // Test API connection
      const result = await MongoProfileService.testConnection();
      if (result.connected) {
        setConnectionStatus('success');
      } else {
        setConnectionStatus('error');
        setErrorMessage(result.message);
      }
    } catch (error: any) {
      setErrorMessage(error.message || 'Connection failed');
      setConnectionStatus('error');
    }
  };

  const migrateData = async () => {
    setMigrationStatus('migrating');
    setMigrationMessage('');

    try {
      const result = await DataMigrationService.migrateFromLocalStorage();
      setMigrationMessage(result.message);
      setMigrationStatus(result.success ? 'success' : 'error');
    } catch (error: any) {
      setMigrationMessage(error.message || 'Migration failed');
      setMigrationStatus('error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Local Storage Diagnostics</CardTitle>
          <p className="text-muted-foreground">Running 100% locally in browser storage (no database or Render backend)</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Connection Test */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Database className="h-4 w-4" />
              Local Storage Check
            </h3>
            <Button
              onClick={testConnection}
              className="w-full"
              disabled={connectionStatus === 'connecting'}
            >
              {connectionStatus === 'connecting' ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking Local Storage...
                </>
              ) : (
                'Verify Local Storage Mode'
              )}
            </Button>

            {connectionStatus === 'success' && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  ✅ Local browser storage is active and ready! No external database or Render required.
                </AlertDescription>
              </Alert>
            )}

            {connectionStatus === 'error' && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  ❌ Local check failed: {errorMessage}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Data Migration */}
          {connectionStatus === 'success' && (
            <div className="space-y-3 border-t pt-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Legacy Data Import
              </h3>
              <p className="text-sm text-muted-foreground">
                Import any legacy localStorage profiles into the current local store
              </p>
              <Button
                onClick={migrateData}
                variant="outline"
                className="w-full"
                disabled={migrationStatus === 'migrating'}
              >
                {migrationStatus === 'migrating' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing Data...
                  </>
                ) : (
                  'Import Legacy localStorage Data'
                )}
              </Button>

              {migrationStatus === 'success' && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    ✅ {migrationMessage}
                  </AlertDescription>
                </Alert>
              )}

              {migrationStatus === 'error' && (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>
                    ❌ {migrationMessage}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <div className="text-center text-sm text-muted-foreground border-t pt-4">
            <p><strong>Local Mode Ready:</strong></p>
            <ol className="text-left mt-2 space-y-1">
              <li>1. All profiles, events, redemptions, and notifications stay in localStorage</li>
              <li>2. Visit <code>/dashboard</code> or <code>/login</code> to use the app locally</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MongoDBTestPage;
