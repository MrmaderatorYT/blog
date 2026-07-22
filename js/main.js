// Fetch the list of posts from posts.json
async function loadPosts() {
    try {
        const response = await fetch('posts.json');
        if (!response.ok) throw new Error('Could not load posts.json');
        
        const posts = await response.json();
        const container = document.getElementById('posts-list');
        container.innerHTML = ''; // clear loading

        if (posts.length === 0) {
            container.innerHTML = '<p>No writeups found.</p>';
            return;
        }

        posts.forEach(post => {
            const article = document.createElement('article');
            article.className = 'post-item';
            
            let tagsHtml = post.tags.map(t => `<span>#${t}</span>`).join('');
            
            article.innerHTML = `
                <h2><a href="post.html?id=${post.id}">${post.title}</a></h2>
                <div class="post-meta-inline">
                    <span class="category-tag">${post.category}</span>
                    <span class="date">${post.date}</span>
                    <span class="tags" style="margin-left:15px;">${tagsHtml}</span>
                </div>
                <p class="summary">${post.summary}</p>
                <a href="post.html?id=${post.id}">[ Read Writeup ]</a>
            `;
            container.appendChild(article);
        });

    } catch (err) {
        console.error(err);
        document.getElementById('posts-list').innerHTML = '<p class="error">Error loading posts. Якщо ти відкрив файл безпосередньо у браузері (file://...), браузер блокує завантаження JSON через CORS. Використай локальний сервер (наприклад, python3 -m http.server).</p>';
    }
}

// Fetch and render a single post based on URL parameter
async function loadPost() {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    
    if (!postId) {
        document.getElementById('post-content').innerHTML = '<p class="error">Post ID not specified.</p>';
        return;
    }

    try {
        // Fetch metadata from posts.json
        const metaResponse = await fetch('posts.json');
        const posts = await metaResponse.json();
        const postMeta = posts.find(p => p.id === postId);

        if (postMeta) {
            // Render Metadata Header
            let tagsHtml = postMeta.tags.map(t => `<span>#${t}</span>`).join('');
            document.getElementById('post-meta').innerHTML = `
                <h1>${postMeta.title}</h1>
                <div class="post-meta-inline">
                    <span class="category-tag">${postMeta.category}</span>
                    <span class="date">${postMeta.date}</span>
                    <span class="tags" style="margin-left:15px;">${tagsHtml}</span>
                </div>
            `;
            document.title = `${postMeta.title} - CTF Writeup`;
        }

        // Fetch the actual markdown content
        const mdResponse = await fetch(`posts/${postId}.md`);
        if (!mdResponse.ok) throw new Error(`Could not find posts/${postId}.md`);
        
        const mdContent = await mdResponse.text();

        // Parse markdown and sanitize HTML
        const rawHtml = marked.parse(mdContent);
        const cleanHtml = DOMPurify.sanitize(rawHtml);
        
        const contentContainer = document.getElementById('post-content');
        contentContainer.innerHTML = cleanHtml;

        // Apply syntax highlighting
        document.querySelectorAll('pre code').forEach((block) => {
            hljs.highlightElement(block);
        });

    } catch (err) {
        console.error(err);
        document.getElementById('post-content').innerHTML = '<p class="error">404: Writeup not found or corrupted.</p>';
    }
}
