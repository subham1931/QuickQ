import fs from 'fs';
import pdf from 'pdf-parse';

const dataBuffer = fs.readFileSync('public/Biryani_Rush_Time_Ordering_System.pdf');

pdf(dataBuffer).then(function (data) {
    console.log(data.text);
}).catch(err => {
    console.error(err);
});
