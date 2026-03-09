/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import AppNavigator from './navigation/AppNavigator';
import { SyncProvider } from './contexts/SyncContext';

export default function App() {
  return (
    <SyncProvider>
      <AppNavigator />
    </SyncProvider>
  );
}
