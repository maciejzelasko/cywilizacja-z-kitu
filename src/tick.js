// zegar w osobnym wątku: przeglądarka wstrzymuje klatki w ukrytej karcie, a w grze sieciowej czekałby na nie rywal
setInterval(()=>postMessage(0),50);
