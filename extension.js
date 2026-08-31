const vscode = require('vscode');

/**
 * @param {vscode.ExtensionContext} context
 */

async function search(query) {
	const endpoint = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`
	try {
		const fetched = await fetch(endpoint, {
			headers: {
				'User-Agent': 'MyVSCodeExtension/1.0 (your-email@example.com)'
			}
		})
		const data = await fetched.json()
		return data.query.search
	} catch (error) {
		console.error("Search error:", error)
		vscode.window.showErrorMessage(`Wikipedia search failed: ${error.message}`)
		return []
	}
}

function strip(HTML){
	return HTML.replace(/<[^>]*>/g, '')
}

async function show() {
	const input = await vscode.window.showInputBox({
		prompt : "What do you wanna lock up",
		placeHolder: "e.g. HTML"
	})

	if(!input) return

	const results = await search(input)

	if(results.length === 0){
		vscode.window.showInformationMessage("No results found")
	}

	const items = results.map(result => ({
		label: result.title,
		detail: strip(result.snippet),
		pageid: result.pageid
	}))

	const selected = await vscode.window.showQuickPick(items, {
		placeHolder: 'Select an article to open'
	})

	if(selected){
		const url = `https://en.wikipedia.org/?curid=${selected.pageid}`
		vscode.env.openExternal(vscode.Uri.parse(url))
	}
}

async function activate(context) {
	const disposable = vscode.commands.registerCommand('instawikipedia.wiki', show)
	context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = {
	activate,
	deactivate
}
