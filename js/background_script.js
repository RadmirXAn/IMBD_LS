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
async function updateExportLists() {
	const data = getStorageObject();
	const listIds = Object.keys(data);

	// Цикл for...of ждет завершения каждой итерации перед переходом к следующей
	for (const ls of listIds) {
		await updateExportList(ls);
	}

	exportListUpdated();
}

//---
function updateExportList(ls) {
	return new Promise((resolve) => {
		const URL = `https://www.imdb.com/list/${ls}/`;

		chrome.tabs.create({ url: URL }, function (tab) {
			const targetTabId = tab.id;

			// 1. Ждем полной загрузки страницы для внедрения скрипта
			function onUpdatedListener(tabId, changeInfo) {
				if (tabId === targetTabId && changeInfo.status === 'complete') {
					chrome.tabs.onUpdated.removeListener(onUpdatedListener);

					chrome.tabs.executeScript(targetTabId, {
						file: '/js/export_ls.js'
					});
				}
			}

			// 2. Ждем закрытия вкладки (скриптом или пользователем вручную)
			function onRemovedListener(tabId) {
				if (tabId === targetTabId) {
					chrome.tabs.onUpdated.removeListener(onUpdatedListener);
					chrome.tabs.onRemoved.removeListener(onRemovedListener);
					resolve(); // Разрешаем Promise — цикл переходит к следующему списку
				}
			}

			chrome.tabs.onUpdated.addListener(onUpdatedListener);
			chrome.tabs.onRemoved.addListener(onRemovedListener);
		});
	});
}

//---
function exportListUpdated() {

	const URL = 'https://www.imdb.com/exports/';

	chrome.tabs.create({ 'url': URL }, function (tab) {

			const targetTabId = tab.id;

			// Ждем полной загрузки страницы для внедрения скрипта
			function onUpdatedListener(tabId, changeInfo) {
				if (tabId === targetTabId && changeInfo.status === 'complete') {
					chrome.tabs.onUpdated.removeListener(onUpdatedListener);

					chrome.tabs.executeScript(targetTabId, {
						file: '/js/export_ls_completed.js'
					});
				}
			}

			chrome.tabs.onUpdated.addListener(onUpdatedListener);
	});
}