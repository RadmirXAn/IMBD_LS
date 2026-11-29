var data_ls = "imbd_ls";
var data_edit = "imbd_edit";

function getStorageObject(){
	return JSON.parse( localStorage.getItem( data_ls ) ) || {};
}

function setStorageObject(value){
	localStorage.setItem(data_ls, JSON.stringify(value));
}

function getEditStorageObject(){
	return JSON.parse( localStorage.getItem( data_edit ) ) || {};
}

function setEditStorageObject(value){
	localStorage.setItem(data_edit, JSON.stringify(value));
}
//---
var communication = function(){
	var data = {};
	data.send = function(obj){
		chrome.runtime.sendMessage(obj);
		chrome.tabs.query({}, tabs => {
			tabs.forEach(tab => {
			chrome.tabs.sendMessage( tab.id, obj );
		  });
		});		
	};
	data.listen = function(callback){
		chrome.runtime.onMessage.addListener(callback);
	};
	return data;
}();

chrome.webNavigation.onReferenceFragmentUpdated.addListener(function(){
	communication.send({action:"updated",data:"test"});
});

communication.listen(action);

var actions = {
	getStorageDataForContent: getStorageDataForContent,
	closeTab: closeTab
};

function action(message, sender){
	actions[message.action] ? actions[message.action](message.data, sender) : false;
}

function closeTab(data, sender){
	chrome.tabs.remove(sender.tab.id);
}

function getStorageDataForContent(data, sender){
	communication.send({action:"showMarks",data:getStorageObject()});
}

//---Default 1
var data_first_start = "imbd_first_start";
if(localStorage.getItem(data_first_start)!=data_first_start){
	localStorage.setItem(data_first_start, data_first_start);
	setStorageObject({
		ls053623886:{title:"Watched (Movies)",color:"#81FF82"},
		ls053626052:{title:"Watched (Series)",color:"#81FF82"},
		ls053625937:{title:"To watch (Movies)",color:"#FFFE76"},
		ls053627049:{title:"To watch (Series)",color:"#FFFE76"}
	});
}
//---Default 0

//---
function updateExportLists() {
	let counter = 1;

	let callback = () => {
		counter--;
		if (counter > 0) {
			return;
		}
		exportListUpdated();
	}

	let data = getStorageObject();

	for (ls in data) {
		counter++;
		updateExportList(ls, callback.bind(this));
	}

	callback();
}

//---
async function updateExportList(ls, callback) {

	//
	const URL = `https://www.imdb.com/list/${ls}/`;
	chrome.tabs.create({ 'url': URL }, function (tab) { 

		const targetTabId = tab.id;

		// Слушаем изменения состояния вкладок
		function listener(tabId, changeInfo) {
			// Проверяем, что обновилась нужная вкладка и страница полностью загрузилась
			if (tabId === tab.id && changeInfo.status === 'complete') {

				// Удаляем слушатель, чтобы скрипт не выполнился повторно при обновлении страницы
				chrome.tabs.onUpdated.removeListener(listener);

				// Внедряем скрипт (можно указать файл или строку с кодом)
				chrome.tabs.executeScript(tab.id, {
					file: '/js/export_ls.js'
					//code: 'alert("succes");'
				});

				// Слушаем закрытие этой конкретной вкладки
				function onRemovedListener(tabId, removeInfo) {
					if (tabId === targetTabId) {
						// Обязательно удаляем слушатель, чтобы не копить утечки памяти
						chrome.tabs.onRemoved.removeListener(onRemovedListener);
						callback(); // Уменьшаем счетчик только после закрытия вкладки
					}
				}

				chrome.tabs.onRemoved.addListener(onRemovedListener);

				//callback();
			}
		}

		chrome.tabs.onUpdated.addListener(listener);

	});

}

function exportListUpdated() {
	chrome.tabs.create({ 'url': 'https://www.imdb.com/exports/' }, function (tab) { });
}