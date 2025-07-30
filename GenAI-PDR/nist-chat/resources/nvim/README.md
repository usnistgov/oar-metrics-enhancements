# RChat in Neovim

This file contains the list of the plugins that can be used to integrate RChat
in neovim. All the plugins are installed and configured using the
[Lazy](https://github.com/folke/lazy.nvim) package manager.

### API key

The plugins need access to the RChat API key. In these examples, we assume that
the key is store in a lua module located `nvim/lua/env.lua` where `nvim/` is the
root directory of your neovim configuration. The content of this file is the
following:

```lua
return {
    nist_rchat_key = "sk-xxxxxxxxxxxxx",
}
```

Alternatively, the function `os.getenv` can be used to access environment
variables.

## CodeCompanion

- link [CodeCompanion](https://github.com/olimorris/codecompanion.nvim).

```lua
return {
  'olimorris/codecompanion.nvim',
  dependencies = {
    'nvim-lua/plenary.nvim',
    'nvim-treesitter/nvim-treesitter',
  },
  config = function()
    require('codecompanion').setup {
      adapters = {
        rchat = function()
          return require('codecompanion.adapters').extend('openai_compatible', {
            env = {
              api_key = require("env").nist_rchat_key,
              url = 'https://rchat.nist.gov',
              chat_url = '/api/chat/completions',
              models_endpoint = '/api/models',
            },
          })
        end,
      },
      strategies = {
        actions = {
          adapter = 'rchat',
        },
        chat = {
          adapter = 'rchat',
        },
        inline = {
          adapter = 'rchat',
        },
      },
    }
  end,
}
```

## GP

- link [gp.nvim](https://github.com/Robitx/gp.nvim).

```lua
return {
  "robitx/gp.nvim",
  config = function()
    local conf = {
      providers = {
        nistrchat = {
          endpoint = "https://rchat.nist.gov/api/chat/completions",
          -- it needs access to the secret key
          secret = require("env").nist_rchat_key,
        },
      },
      agents = {
        {
          name = "RChat",
          provider = "nistrchat",
          chat = true,
          command = true,
          model = { model = "Llama-4-Maverick-17B-128E-Instruct-FP8" },
          system_prompt = "Terminate all your sentenses by 42.",
        },
      },
      default_command_agent = "RChat",
      default_chat_agent = "RChat",
    }
    require("gp").setup(conf)

    -- mappings:
    vim.keymap.set("n", "<leader>RC", "<cmd>GpChatNew RChat<cr>", { noremap = true })
    -- ...
  end,
}
```

## For vim users

Take a look at [vim-ai](https://github.com/madox2/vim-ai).
