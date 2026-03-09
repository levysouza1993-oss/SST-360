import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomeScreen from '../screens/HomeScreen';
import NovaAprScreen from '../screens/NovaAprScreen';
import ChecklistScreen from '../screens/ChecklistScreen';
import AssinaturaDdsScreen from '../screens/AssinaturaDdsScreen';
import PgrScreen from '../screens/PgrScreen';
import FdsScreen from '../screens/FdsScreen';
import DashboardScreen from '../screens/DashboardScreen';
import CadastroFDSScreen from '../screens/CadastroFDSScreen';
import RelatorioGeralScreen from '../screens/RelatorioGeralScreen';

export default function AppNavigator() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/apr" element={<NovaAprScreen />} />
        <Route path="/checklist" element={<ChecklistScreen />} />
        <Route path="/dds" element={<AssinaturaDdsScreen />} />
        <Route path="/pgr" element={<PgrScreen />} />
        <Route path="/fds" element={<FdsScreen />} />
        <Route path="/dashboard" element={<DashboardScreen />} />
        <Route path="/fds/novo" element={<CadastroFDSScreen />} />
        <Route path="/relatorio" element={<RelatorioGeralScreen />} />
      </Routes>
    </BrowserRouter>
  );
}
