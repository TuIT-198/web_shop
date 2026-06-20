import React, { useState, useEffect } from 'react';
import { Select, Input, Space } from 'antd';
import axios from 'axios';

const AddressSelect = ({ address, city, onChange }) => {
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedWard, setSelectedWard] = useState(null);
  const [street, setStreet] = useState('');

  // Lấy danh sách tỉnh thành
  useEffect(() => {
    axios.get('https://provinces.open-api.vn/api/?depth=3')
      .then(res => setProvinces(res.data))
      .catch(err => console.error(err));
  }, []);

  // Khởi tạo giá trị ban đầu nếu có
  // Do backend lưu chuỗi cộng dồn, ta không thể bóc tách hoàn hảo 100% được,
  // nhưng ta có thể thử matching hoặc chỉ để người dùng tự chọn lại.
  // Ở đây để đơn giản và chuẩn xác, chúng ta ưu tiên người dùng tự chọn mới.
  
  // Hàm trigger khi có thay đổi
  const triggerChange = (newProvince, newDistrict, newWard, newStreet) => {
    if (onChange) {
      const parts = [];
      if (newStreet) parts.push(newStreet);
      if (newWard) parts.push(newWard.name);
      if (newDistrict) parts.push(newDistrict.name);
      if (newProvince) parts.push(newProvince.name);
      
      const newAddress = parts.join(', ');
      const newCity = newProvince ? newProvince.name : '';
      
      onChange(newAddress, newCity);
    }
  };

  const handleProvinceChange = (val, option) => {
    const prov = provinces.find(p => p.code === val);
    setSelectedProvince(prov);
    setDistricts(prov?.districts || []);
    setSelectedDistrict(null);
    setWards([]);
    setSelectedWard(null);
    triggerChange(prov, null, null, street);
  };

  const handleDistrictChange = (val, option) => {
    const dist = districts.find(d => d.code === val);
    setSelectedDistrict(dist);
    setWards(dist?.wards || []);
    setSelectedWard(null);
    triggerChange(selectedProvince, dist, null, street);
  };

  const handleWardChange = (val, option) => {
    const ward = wards.find(w => w.code === val);
    setSelectedWard(ward);
    triggerChange(selectedProvince, selectedDistrict, ward, street);
  };

  const handleStreetChange = (e) => {
    const val = e.target.value;
    setStreet(val);
    triggerChange(selectedProvince, selectedDistrict, selectedWard, val);
  };

  const selectStyle = {
    flex: 1,
    minWidth: '120px',
    borderBottom: '1px solid #ccc',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
      <div style={{ display: 'flex', gap: '15px', width: '100%', flexWrap: 'wrap' }}>
        <Select
          showSearch
          variant="borderless"
          style={selectStyle}
          placeholder="Chọn Tỉnh/Thành phố"
          optionFilterProp="children"
          onChange={handleProvinceChange}
          value={selectedProvince?.code || undefined}
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={provinces.map(p => ({ value: p.code, label: p.name }))}
        />
        <Select
          showSearch
          variant="borderless"
          style={selectStyle}
          placeholder="Chọn Quận/Huyện"
          optionFilterProp="children"
          onChange={handleDistrictChange}
          value={selectedDistrict?.code || undefined}
          disabled={!selectedProvince}
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={districts.map(d => ({ value: d.code, label: d.name }))}
        />
        <Select
          showSearch
          variant="borderless"
          style={selectStyle}
          placeholder="Chọn Phường/Xã"
          optionFilterProp="children"
          onChange={handleWardChange}
          value={selectedWard?.code || undefined}
          disabled={!selectedDistrict}
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={wards.map(w => ({ value: w.code, label: w.name }))}
        />
      </div>
      <Input 
        variant="borderless"
        style={{ borderBottom: '1px solid #ccc', borderRadius: 0, padding: '4px 11px' }}
        placeholder="Số nhà, tên đường cụ thể..." 
        value={street}
        onChange={handleStreetChange}
      />
    </div>
  );
};

export default AddressSelect;
