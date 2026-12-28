#!/bin/sh
# Rebuilds index.html from the parts, in this order
cd "$(dirname "$0")"
(cat head.html part1.js part2.js font7.js part3.js part4.js part5.js part7.js part8.js part9.js part10.js part6.js; echo '</script></body></html>') > ../index.html
