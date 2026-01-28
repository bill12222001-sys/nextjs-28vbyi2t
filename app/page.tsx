'use client';

import React, { useState } from 'react';
import {
  ClipboardList,
  Factory,
  FlaskConical,
  Plane,
  Search,
  Plus,
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Box,
  RefreshCw,
  FileText,
  Truck,
  Tags,
  Database,
  Settings,
  QrCode,
} from 'lucide-react';

export default function SmartFactorySystemV4() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // --- 1. 資料庫層 (Data Model) [cite: 2, 3] ---
  // 加入規格代號 (Spec ID) 與 配方編號 (BOM ID)
  const INVENTORY_DB = {
    N601H: { specId: 'SPEC-N01', bomId: 'BOM-A01', stock: 5000, unit: 'L' },
    N610H: { specId: 'SPEC-N10', bomId: 'BOM-A02', stock: 150, unit: 'L' },
    P611H: { specId: 'SPEC-P11', bomId: 'BOM-B01', stock: 8000, unit: 'kg' },
    P601H: { specId: 'SPEC-P01', bomId: 'BOM-B02', stock: 200, unit: 'kg' },
    P701: { specId: 'SPEC-P70', bomId: 'BOM-C01', stock: 3000, unit: 'kg' },
    P701HF: { specId: 'SPEC-P7H', bomId: 'BOM-C02', stock: 100, unit: 'kg' },
  };

  const TEST_OPTIONS = ['COA 分析', '物性檢測', 'RoHS', 'TDS 核對'];

  // --- 2. 訂單與流程資料  ---
  const [orders, setOrders] = useState([
    {
      id: 'ORD-901',
      customer: '廣達電腦',
      product: 'N601H',
      spec: 'SPEC-N01',
      qty: 2000,
      status: '待出貨',
      dept: '倉儲物流',
      stage: '包裝貼標',
      tests: ['COA 分析'],
      qrCode: 'QR-901-N601H',
      log: '系統判定庫存充足。已跳過生產，直接發送至倉儲進行 QR 貼標。',
    },
    {
      id: 'ORD-902',
      customer: '鴻海精密',
      product: 'N610H',
      spec: 'SPEC-N10',
      qty: 5000,
      status: '生產中',
      dept: '再生處理課',
      stage: 'BOM配對',
      tests: ['物性檢測', 'RoHS'],
      qrCode: null,
      log: '庫存不足。AI 審單通過。已鎖定原料批號，下達 MES 生產指令。',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    customer: '',
    product: 'N601H',
    qty: '',
    selectedTests: [],
  });

  const toggleTest = (test) => {
    if (form.selectedTests.includes(test)) {
      setForm({
        ...form,
        selectedTests: form.selectedTests.filter((t) => t !== test),
      });
    } else {
      setForm({ ...form, selectedTests: [...form.selectedTests, test] });
    }
  };

  // --- 3. 核心邏輯：AI 審單與分流  ---
  const handleAutoProcess = (e) => {
    e.preventDefault();
    const reqQty = parseInt(form.qty) || 0;
    const productData = INVENTORY_DB[form.product];
    const currentStock = productData?.stock || 0;
    const hasStock = currentStock >= reqQty;

    let newOrder = {
      id: `ORD-${900 + orders.length + 1}`,
      customer: form.customer,
      product: form.product,
      spec: productData.specId,
      qty: reqQty,
      tests: form.selectedTests,
      qrCode: null,
      status: '',
      dept: '',
      stage: '',
      log: '',
    };

    if (hasStock) {
      // 流程 A: 有庫存 -> 直接進入倉儲包裝 [cite: 2]
      newOrder.status = '待出貨';
      newOrder.dept = '倉儲物流';
      newOrder.stage = '包裝貼標';
      newOrder.log = `✅ 庫存充足 (${currentStock} >= ${reqQty})。AI 自動指派：倉儲物流 (執行 QR Code 貼標)。`;
      newOrder.qrCode = `QR-${newOrder.id}-${form.product}`; // 模擬生成 QR
      setActiveTab('warehouse');
    } else {
      // 流程 B: 沒庫存 -> 進入生產循環
      newOrder.status = '待排程';
      newOrder.dept = '再生處理課';
      newOrder.stage = 'BOM配對';
      newOrder.log = `⚠️ 庫存不足。AI 自動指派：\n1. 再生處理課：調用配方 ${
        productData.bomId
      }，鎖定原料。\n2. 研發課：預備檢驗標準 (${form.selectedTests.join(
        ', '
      )})`;
      setActiveTab('dashboard');
    }

    setOrders([newOrder, ...orders]);
    setIsModalOpen(false);
    setForm({ customer: '', product: 'N601H', qty: '', selectedTests: [] });
    alert(newOrder.log);
  };

  // 模擬工廠動作：生產完畢 -> 送研發 -> 送倉儲
  const advanceOrder = (id, currentDept) => {
    let updatedOrders = orders.map((o) => {
      if (o.id === id) {
        if (currentDept === '再生處理課') {
          return {
            ...o,
            dept: '研發課',
            stage: '品質檢驗',
            log: o.log + '\n➜ 生產完成，樣本已送研發課檢驗。',
          };
        } else if (currentDept === '研發課') {
          return {
            ...o,
            dept: '倉儲物流',
            stage: '包裝貼標',
            qrCode: `QR-${o.id}-${o.product}`,
            log: o.log + '\n➜ 檢驗合格 (Pass)，已送倉儲包裝。',
          };
        } else if (currentDept === '倉儲物流') {
          return {
            ...o,
            dept: '國際貿易課',
            stage: '出貨運送',
            status: '已出貨',
            log: o.log + '\n➜ 棧板打包完成，已裝櫃出貨。',
          };
        }
      }
      return o;
    });
    setOrders(updatedOrders);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* --- 左側功能選單 (依照部門責任劃分) [cite: 3] --- */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col p-4">
        <div className="flex items-center gap-2 mb-8 font-bold text-xl tracking-wider">
          <Database className="text-blue-500" /> Digital Factory{' '}
          <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">
            V4
          </span>
        </div>

        {/* 即時庫存監控 */}
        <div className="mb-6 p-4 bg-slate-800/50 rounded border border-slate-700">
          <div className="text-xs text-slate-400 mb-2 font-bold flex justify-between">
            <span>型號 / 規格</span>
            <span>庫存</span>
          </div>
          <div className="space-y-1 overflow-y-auto max-h-32">
            {Object.entries(INVENTORY_DB).map(([name, data]) => (
              <div
                key={name}
                className="flex justify-between text-xs hover:bg-slate-800 p-1 rounded cursor-default"
              >
                <span className="text-slate-300 font-mono">
                  {name}{' '}
                  <span className="text-[10px] text-slate-500 block">
                    {data.specId}
                  </span>
                </span>
                <span
                  className={
                    data.stock < 500
                      ? 'text-red-400 font-bold'
                      : 'text-green-400'
                  }
                >
                  {data.stock}
                </span>
              </div>
            ))}
          </div>
        </div>

        <nav className="space-y-1">
          <SidebarBtn
            label="國際貿易課 (接單)"
            icon={<Plus />}
            active={false}
            onClick={() => setIsModalOpen(true)}
            highlight={true}
          />
          <div className="h-px bg-slate-800 my-2"></div>
          <SidebarBtn
            label="全廠戰情室"
            icon={<ClipboardList />}
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
          />
          <SidebarBtn
            label="再生處理課 (MES)"
            icon={<Factory />}
            active={activeTab === 'production'}
            onClick={() => setActiveTab('production')}
            badge={orders.filter((o) => o.dept === '再生處理課').length}
          />
          <SidebarBtn
            label="研發課 (配方/QA)"
            icon={<FlaskConical />}
            active={activeTab === 'rd'}
            onClick={() => setActiveTab('rd')}
            badge={orders.filter((o) => o.dept === '研發課').length}
          />
          <SidebarBtn
            label="倉儲物流 (QR/出貨)"
            icon={<Box />}
            active={activeTab === 'warehouse'}
            onClick={() => setActiveTab('warehouse')}
            badge={orders.filter((o) => o.dept === '倉儲物流').length}
          />
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-800 text-xs text-slate-500 flex gap-2">
          <Settings size={14} /> 系統設定 | 資料保留 5 年
        </div>
      </aside>

      {/* --- 主畫面 --- */}
      <main className="flex-1 flex flex-col p-6 overflow-auto">
        {/* === 1. 全廠戰情室 === */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardList /> 訂單自動化追蹤
            </h1>
            <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="p-4">單號</th>
                    <th className="p-4">產品/規格</th>
                    <th className="p-4">AI 決策紀錄 (Log)</th>
                    <th className="p-4">目前權責單位</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-800/50">
                      <td className="p-4 font-mono text-slate-400">{o.id}</td>
                      <td className="p-4">
                        <div className="font-bold text-white">{o.product}</div>
                        <div className="text-xs text-slate-500">{o.spec}</div>
                      </td>
                      <td className="p-4 text-slate-300 whitespace-pre-wrap text-xs">
                        {o.log}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded text-xs border ${
                            o.dept === '再生處理課'
                              ? 'bg-orange-900/50 border-orange-800 text-orange-300'
                              : o.dept === '研發課'
                              ? 'bg-purple-900/50 border-purple-800 text-purple-300'
                              : o.dept === '倉儲物流'
                              ? 'bg-blue-900/50 border-blue-800 text-blue-300'
                              : 'bg-green-900/50 border-green-800 text-green-300'
                          }`}
                        >
                          {o.dept} - {o.stage}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === 2. 再生處理課 (MES) [cite: 1, 4] === */}
        {activeTab === 'production' && (
          <div className="space-y-6 animate-in fade-in">
            <header className="p-4 bg-orange-900/20 border border-orange-900/50 rounded-lg">
              <h1 className="text-2xl font-bold text-orange-400 flex items-center gap-2">
                <Factory /> 再生處理課 - 生產看板
              </h1>
              <p className="text-orange-200/50 text-sm mt-1">
                任務：BOM 配方調用、原料鎖定、製程參數下載
              </p>
            </header>
            <div className="grid grid-cols-2 gap-4">
              {orders
                .filter((o) => o.dept === '再生處理課')
                .map((o) => (
                  <div
                    key={o.id}
                    className="bg-slate-900 p-4 rounded border border-orange-900/50"
                  >
                    <div className="flex justify-between mb-4">
                      <div className="font-bold text-lg">
                        {o.product}{' '}
                        <span className="text-slate-500 text-sm">
                          ({o.qty} {INVENTORY_DB[o.product]?.unit})
                        </span>
                      </div>
                      <span className="font-mono text-xs bg-slate-950 p-1 rounded text-orange-400">
                        BOM: {INVENTORY_DB[o.product]?.bomId}
                      </span>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="text-xs text-slate-400 flex gap-2">
                        <CheckCircle2 size={12} /> 原料批號已鎖定
                      </div>
                      <div className="text-xs text-slate-400 flex gap-2">
                        <CheckCircle2 size={12} /> 參數已下載至機台
                      </div>
                    </div>
                    <button
                      onClick={() => advanceOrder(o.id, '再生處理課')}
                      className="w-full bg-orange-600 hover:bg-orange-500 text-white py-2 rounded font-bold flex justify-center gap-2"
                    >
                      <Factory size={16} /> 生產完成 -> 送研發檢驗
                    </button>
                  </div>
                ))}
            </div>
            {orders.filter((o) => o.dept === '再生處理課').length === 0 && (
              <div className="text-center text-slate-500 py-10">
                目前無生產任務
              </div>
            )}
          </div>
        )}

        {/* === 3. 研發課 (QA/LIMS) [cite: 2, 6] === */}
        {activeTab === 'rd' && (
          <div className="space-y-6 animate-in fade-in">
            <header className="p-4 bg-purple-900/20 border border-purple-900/50 rounded-lg">
              <h1 className="text-2xl font-bold text-purple-400 flex items-center gap-2">
                <FlaskConical /> 研發課 - 品質檢驗 (LIMS)
              </h1>
              <p className="text-purple-200/50 text-sm mt-1">
                任務：配方管理、成品檢驗、COA 判定
              </p>
            </header>
            <div className="grid grid-cols-2 gap-4">
              {orders
                .filter((o) => o.dept === '研發課')
                .map((o) => (
                  <div
                    key={o.id}
                    className="bg-slate-900 p-4 rounded border border-purple-900/50"
                  >
                    <div className="flex justify-between mb-4">
                      <div className="font-bold text-lg">{o.product}</div>
                      <span className="text-xs bg-purple-900/50 text-purple-300 px-2 py-1 rounded">
                        待檢驗
                      </span>
                    </div>
                    <div className="bg-slate-950 p-3 rounded border border-slate-800 mb-4">
                      <div className="text-xs text-slate-400 mb-2">
                        應執行檢測項目：
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {o.tests.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded border border-purple-600/30"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => advanceOrder(o.id, '研發課')}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded font-bold flex justify-center gap-2"
                    >
                      <FileText size={16} /> 判定合格 -> 產生 COA -> 送倉儲
                    </button>
                  </div>
                ))}
            </div>
            {orders.filter((o) => o.dept === '研發課').length === 0 && (
              <div className="text-center text-slate-500 py-10">
                目前無待檢驗項目
              </div>
            )}
          </div>
        )}

        {/* === 4. 倉儲物流 (包裝/出貨)  === */}
        {activeTab === 'warehouse' && (
          <div className="space-y-6 animate-in fade-in">
            <header className="p-4 bg-blue-900/20 border border-blue-900/50 rounded-lg">
              <h1 className="text-2xl font-bold text-blue-400 flex items-center gap-2">
                <Box /> 倉儲物流 - 包裝出貨
              </h1>
              <p className="text-blue-200/50 text-sm mt-1">
                任務：QR Code 貼標、棧板管理、文件生成
              </p>
            </header>
            <div className="grid gap-4">
              {orders
                .filter((o) => o.dept === '倉儲物流')
                .map((o) => (
                  <div
                    key={o.id}
                    className="bg-slate-900 p-4 rounded border border-blue-900/50 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-bold text-lg text-white">
                        {o.product}{' '}
                        <span className="text-sm font-normal text-slate-400">
                          ({o.qty} {INVENTORY_DB[o.product]?.unit})
                        </span>
                      </div>
                      <div className="text-slate-400 text-sm mt-1">
                        客戶: {o.customer}
                      </div>
                      {o.qrCode && (
                        <div className="mt-2 flex items-center gap-2 text-blue-300 text-xs bg-blue-900/30 p-2 rounded border border-blue-800">
                          <QrCode size={16} /> 標籤 ID: {o.qrCode}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => advanceOrder(o.id, '倉儲物流')}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded font-bold flex items-center gap-2"
                    >
                      <Truck size={18} /> 掃碼出貨
                    </button>
                  </div>
                ))}
            </div>
            {orders.filter((o) => o.dept === '倉儲物流').length === 0 && (
              <div className="text-center text-slate-500 py-10">
                目前無待出貨項目
              </div>
            )}
          </div>
        )}

        {/* 建立訂單視窗 (國際貿易課) */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-slate-900 p-6 rounded-xl w-[500px] border border-slate-700 shadow-2xl animate-in zoom-in-95">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Plane className="text-green-500" /> 國際貿易課 - 接單作業
              </h3>

              <form onSubmit={handleAutoProcess} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400">客戶</label>
                    <input
                      required
                      className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-white"
                      value={form.customer}
                      onChange={(e) =>
                        setForm({ ...form, customer: e.target.value })
                      }
                      placeholder="客戶名稱"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">數量</label>
                    <input
                      required
                      type="number"
                      className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-white"
                      value={form.qty}
                      onChange={(e) =>
                        setForm({ ...form, qty: e.target.value })
                      }
                      placeholder="數量"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400">
                    產品型號 (含 BOM/Spec 資訊)
                  </label>
                  <select
                    className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-white font-mono"
                    value={form.product}
                    onChange={(e) =>
                      setForm({ ...form, product: e.target.value })
                    }
                  >
                    {Object.entries(INVENTORY_DB).map(([p, d]) => (
                      <option key={p} value={p}>
                        {p} ({d.specId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-950 p-3 rounded border border-slate-800">
                  <label className="text-xs text-slate-400 mb-2 block flex items-center gap-1">
                    <FlaskConical size={12} /> 勾選檢測需求 (連動研發課)：
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TEST_OPTIONS.map((test) => (
                      <label
                        key={test}
                        className="flex items-center gap-2 cursor-pointer hover:bg-slate-900 p-1 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={form.selectedTests.includes(test)}
                          onChange={() => toggleTest(test)}
                          className="rounded border-slate-700 bg-slate-900 accent-blue-500"
                        />
                        <span className="text-sm text-slate-300">{test}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-slate-800 text-slate-300 py-2 rounded"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 hover:bg-green-500 text-white py-2 rounded font-bold shadow-lg shadow-green-900/20"
                  >
                    AI 審單 & 拋轉 &rarr;
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// 元件
function SidebarBtn({ label, icon, active, onClick, badge, highlight }) {
  return (
    <button
      onClick={onClick}
      className={`w-full p-3 rounded flex justify-between items-center transition-all ${
        highlight
          ? 'bg-green-600 text-white hover:bg-green-500 shadow-lg shadow-green-900/20'
          : active
          ? 'bg-blue-600 text-white'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-3">
        {icon} {label}
      </div>
      {badge > 0 && (
        <span className="bg-slate-950 px-2 py-0.5 rounded-full text-xs">
          {badge}
        </span>
      )}
    </button>
  );
}
