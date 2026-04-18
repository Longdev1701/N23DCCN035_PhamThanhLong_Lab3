const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// 2. Cấu hình middleware cors để chỉ cho phép truy cập từ 'http://localhost:3000'
app.use(cors({
    origin: 'http://localhost:3000'
}));

// Hỗ trợ parse JSON cho body của request (chuẩn bị sẵn cho việc Create, Delete sau này)
app.use(express.json());

// 3. Tạo một mảng dữ liệu products giả lập (id, name, price)
let products = [
    { id: 1, name: 'Laptop Gaming ASUS ROG', price: 1500 },
    { id: 2, name: 'Bàn phím cơ Keychron Q1', price: 150 },
    { id: 3, name: 'Chuột Logitech MX Master 3S', price: 100 },
    { id: 4, name: 'Màn hình Dell UltraSharp 27', price: 500 },
];

// 4. Tạo GET route /api/products để trả về danh sách này.
app.get('/api/products', (req, res) => {
    res.status(200).json(products);
});

// Thêm POST route để tạo sản phẩm mới
app.post('/api/products', (req, res) => {
    const { name, price } = req.body;
    if (!name || !price) {
        return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ tên và giá.' });
    }
    const newProduct = {
        id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
        name,
        price: Number(price)
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

// Thêm DELETE route để xoá sản phẩm
app.delete('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
        return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
    }
    products.splice(index, 1);
    res.status(200).json({ message: 'Xoá sản phẩm thành công.' });
});

// 5. Cấu hình để server chạy tại port 5000.
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
